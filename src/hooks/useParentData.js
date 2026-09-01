import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import dayjs from '../utils/datetime';
import {
  fetchChildren,
  fetchDashboard,
  fetchTimeline,
  markMessageAsRead,
  markNotificationAsRead,
} from '../services/supabaseApi';
import { useAuth } from '../store/AuthContext';

const baseReleaseState = { status: 'idle' };
const MESSAGE_READ_KEY = 'readMessages:';
const NOTIFICATION_READ_KEY = 'readNotifications:';

const getMessageReadKey = (userId) => `${MESSAGE_READ_KEY}${userId ?? 'anon'}`;
const getNotificationReadKey = (userId) => `${NOTIFICATION_READ_KEY}${userId ?? 'anon'}`;

const parseReadCache = (raw) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => item?.toString()).filter(Boolean) : [];
  } catch (err) {
    return [];
  }
};

const normalizeTime = (dateTime) => dayjs(dateTime).add(-dayjs().utcOffset(), 'minute');
const normalizeText = (value) =>
  (value ?? '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const splitEventDetail = (detail) => {
  const text = (detail ?? '').toString();
  const parts = text.split(' em ');
  if (parts.length >= 2) {
    return { direction: parts[0].trim(), equipment: parts.slice(1).join(' em ').trim() };
  }
  return { direction: text || 'Evento', equipment: '' };
};

const resolveCourseName = (item) => {
  const raw =
    item?.nome_curso ??
    item?.curso ??
    item?.detalhe_secundario ??
    item?.categoria ??
    item?.category ??
    null;
  const normalized = normalizeText(raw);
  if (!normalized || normalized === 'normal') return null;
  return raw;
};

const isCourseEvent = (item) => {
  const normalized = normalizeText(
    item?.categoria ??
      item?.category ??
      item?.nome_curso ??
      item?.curso ??
      item?.detalhe_secundario ??
      ''
  );
  if (!normalized) return false;
  return normalized !== 'normal';
};

const matchesSelectedChild = (item, selectedKey) => {
  if (!selectedKey) return true;
  const candidates = [
    item?.studentId,
    item?.aluno_id,
    item?.aluno_id_processado,
    item?.childId,
    item?.id_aluno,
  ];
  for (const candidate of candidates) {
    if (candidate == null) continue;
    const value = candidate.toString();
    if (value === '-1' || value === selectedKey) return true;
  }
  return false;
};

const buildStudentMaps = (childrenList) => {
  const nameMap = {};
  const classMap = {};

  (childrenList ?? []).forEach((child) => {
    const studentId = child.aluno_id ?? child.student_id ?? child.id ?? null;
    if (studentId == null) return;
    const name = child.nome ?? child.aluno_nome ?? child.nome_aluno ?? child.name ?? '';
    const grade = child.turma ?? child.aluno_turma ?? child.turma_aluno ?? child.grade ?? '';
    const nameKey = normalizeText(name);
    const gradeKey = normalizeText(grade);

    if (nameKey && nameMap[nameKey] == null) {
      nameMap[nameKey] = studentId;
    }
    if (gradeKey && classMap[gradeKey] == null) {
      classMap[gradeKey] = studentId;
    }
  });

  return { nameMap, classMap };
};

const resolveStudentIdFromName = (rawName, nameMap, classMap) => {
  const nameKey = normalizeText(rawName);
  if (!nameKey) return null;
  if (nameMap[nameKey] != null) return nameMap[nameKey];
  if (nameKey.includes('geral')) return -1;

  for (const [classKey, studentId] of Object.entries(classMap)) {
    if (classKey && nameKey.includes(classKey)) {
      return studentId;
    }
  }

  return null;
};

const processTimelineItems = (timeline, nameMap, classMap) =>
  (timeline ?? []).map((item) => {
    const alunoNome = item.aluno_nome ?? item.nome_aluno ?? item.nome ?? item.turma_alvo ?? '';
    const alunoIdProcessado = resolveStudentIdFromName(alunoNome, nameMap, classMap);
    return { ...item, aluno_id_processado: alunoIdProcessado };
  });

const processCoursesItems = (courses, nameMap) =>
  (courses ?? []).map((course) => {
    const alunoNome = course.aluno_nome ?? course.nome_aluno ?? course.nome ?? '';
    const nameKey = normalizeText(alunoNome);
    const alunoIdProcessado = nameKey && nameMap[nameKey] != null ? nameMap[nameKey] : null;
    return { ...course, aluno_id_processado: alunoIdProcessado };
  });

const parseTimeline = (timeline, childrenList) => {
  const events = [];
  const notifications = [];
  const messages = [];
  const childByName = {};

  (childrenList ?? []).forEach((child) => {
    const nameKey = normalizeText(child.nome ?? child.aluno_nome ?? child.nome_aluno ?? child.name);
    if (!nameKey || childByName[nameKey]) return;
    childByName[nameKey] = child;
  });

  (timeline ?? []).forEach((item, index) => {
    const tipo = normalizeText(item.tipo);
    const recordId = item.registro_id ?? item.id ?? index;
    const processedId = item.aluno_id_processado ?? null;

    if (tipo.includes('evento') || tipo.includes('acesso')) {
      const studentName = item.aluno_nome ?? item.nome_aluno ?? item.nome ?? 'Aluno';
      const child = childByName[normalizeText(studentName)];
      const studentId =
        item.aluno_id ??
        item.student_id ??
        processedId ??
        child?.aluno_id ??
        child?.student_id ??
        child?.id ??
        null;
      const childGrade = child?.turma ?? child?.aluno_turma ?? child?.turma_aluno ?? child?.grade ?? null;
      const courseName = resolveCourseName(item);
      const category = courseName ? 'Curso' : 'Normal';
      const detail = splitEventDetail(item.detalhe_principal);

      const childIdValue = studentId != null ? String(studentId) : (processedId != null ? String(processedId) : undefined);
      events.push({
        id: recordId,
        aluno_nome: studentName,
        turma: item.aluno_turma ?? childGrade ?? null,
        data_hora: item.data_hora,
        direcao: detail.direction,
        equipamento: detail.equipment,
        escola_nome: item.nome_escola,
        categoria: category,
        nome_curso: courseName,
        detalhe_principal: item.detalhe_principal ?? null,
        detalhe_secundario: item.detalhe_secundario ?? null,
        aluno_id: studentId,
        studentId,
        aluno_id_processado: processedId,
        childId: childIdValue,
      });
      return;
    }

    if (tipo.includes('mensagem')) {
      messages.push({
        id: `${recordId}`,
        sender: item.aluno_nome ?? item.nome_aluno ?? item.nome ?? 'Escola',
        preview: item.detalhe_principal ?? '',
        fullMessage: item.detalhe_secundario ?? item.detalhe_principal ?? '',
        timestamp: item.data_hora,
        unread: item.lida === false || item.lida == null,
        aluno_id_processado: processedId,
        childId: processedId != null ? String(processedId) : undefined,
      });
      return;
    }

    if (tipo.includes('notificacao')) {
      notifications.push({
        id: `${recordId}`,
        type: 'info',
        title: item.detalhe_principal ?? 'Notificação',
        description: item.detalhe_secundario ?? '',
        timestamp: item.data_hora,
        read: item.lida === true,
        target: item.turma_alvo ?? null,
        escola: item.nome_escola ?? '',
        aluno_id_processado: processedId,
        childId: processedId != null ? String(processedId) : undefined,
      });
    }
  });

  return { events, notifications, messages };
};

function buildChildren(history, childrenData) {
  const map = {};
  const nameIndex = {};

  (childrenData ?? []).forEach((child) => {
    const name = child.nome ?? child.aluno_nome ?? child.nome_aluno ?? child.name ?? null;
    const grade = child.turma ?? child.aluno_turma ?? child.turma_aluno ?? child.grade ?? null;
    const studentId = child.aluno_id ?? child.student_id ?? child.id;
    const nameKey = name && grade
      ? `${name.trim().toLowerCase()}-${grade.trim().toLowerCase()}`
      : name?.trim().toLowerCase();
    const childId = studentId != null ? String(studentId) : nameKey;
    if (!childId || map[childId]) return;

    map[childId] = {
      id: childId,
      name: name ?? 'Aluno',
      grade: grade ?? 'Turma não informada',
      shift: child.turno ?? child.turno_nome ?? child.escola_nome ?? child.shift ?? 'Unidade',
      studentId,
      registration: child.aluno_id_local ?? child.matricula ?? child.registration ?? null,
      photo: child.foto ?? child.photo ?? child.imagem ?? child.foto_url ?? null,
    };
    if (nameKey) {
      nameIndex[nameKey] = childId;
    }
  });

  (history ?? []).forEach((item) => {
    const studentKey = item?.studentId != null ? item.studentId.toString() : '';
    const itemName = item?.aluno_nome ?? item?.nome_aluno ?? item?.nome ?? null;
    const itemGrade = item?.turma ?? item?.aluno_turma ?? item?.turma_aluno ?? item?.grade ?? null;
    const nameKey =
      itemName && itemGrade
        ? `${itemName.trim().toLowerCase()}-${itemGrade.trim().toLowerCase()}`
        : itemName?.trim().toLowerCase();

    const childId = studentKey || item?.childId || nameKey;
    if (!childId || map[childId]) return;
    if (nameKey && nameIndex[nameKey]) return;

    map[childId] = {
      id: childId,
      name: itemName ?? 'Aluno',
      grade: itemGrade ?? 'Turma não informada',
      shift: item?.turno ?? item?.turno_nome ?? item?.escola_nome ?? item?.shift ?? 'Unidade',
      studentId: item.studentId,
      registration: item.aluno_id_local ?? item.registration ?? null,
      photo: item.foto ?? item.photo ?? item.imagem ?? item.foto_url ?? null,
    };
    if (nameKey) {
      nameIndex[nameKey] = childId;
    }
  });

  return Object.values(map);
}

function signature(list) {
  if (!list || list.length === 0) return 'empty';
  const first = list[0];
  return `${list.length}-${first.timestamp ?? first.data_hora}-${first.id ?? first.aluno_nome ?? ''}`;
}

export function useParentData() {
  const { user, isAuthenticated, bootstrap, credentials } = useAuth();
  const [history, setHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [coursesData, setCoursesData] = useState([]);
  const [childrenData, setChildrenData] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();
  const [releaseState, setReleaseState] = useState(baseReleaseState);
  const historySigRef = useRef('');
  const notifSigRef = useRef('');
  const msgSigRef = useRef('');
  const appStateRef = useRef(AppState.currentState);
  const bootstrapAppliedRef = useRef(false);
  const messageReadRef = useRef(new Set());
  const notificationReadRef = useRef(new Set());
  const canNotify = Constants?.appOwnership !== 'expo';
  const hasBootstrapData = !!(bootstrap && ((bootstrap.children ?? []).length || (bootstrap.timeline ?? []).length));
  const hasCredentials = !!(credentials?.schoolId && credentials?.login && credentials?.passwordHash);

  const applyMessageReadCache = useCallback((list) => {
    const cache = messageReadRef.current;
    if (!cache || cache.size === 0) return list;
    return (list ?? []).map((item) => {
      const id = item?.id != null ? item.id.toString() : '';
      return id && cache.has(id) ? { ...item, unread: false } : item;
    });
  }, []);

  const applyNotificationReadCache = useCallback((list) => {
    const cache = notificationReadRef.current;
    if (!cache || cache.size === 0) return list;
    return (list ?? []).map((item) => {
      const id = item?.id != null ? item.id.toString() : '';
      return id && cache.has(id) ? { ...item, read: true } : item;
    });
  }, []);

  const persistMessageReadCache = useCallback(
    async (cache) => {
      if (!user?.id) return;
      const key = getMessageReadKey(user.id);
      const payload = JSON.stringify(Array.from(cache).slice(-500));
      await AsyncStorage.setItem(key, payload);
    },
    [user?.id]
  );

  const persistNotificationReadCache = useCallback(
    async (cache) => {
      if (!user?.id) return;
      const key = getNotificationReadKey(user.id);
      const payload = JSON.stringify(Array.from(cache).slice(-500));
      await AsyncStorage.setItem(key, payload);
    },
    [user?.id]
  );

  const loadMessageReadCache = useCallback(async () => {
    if (!user?.id) return;
    const key = getMessageReadKey(user.id);
    const raw = await AsyncStorage.getItem(key);
    const cachedIds = parseReadCache(raw);
    messageReadRef.current = new Set(cachedIds);
    setMessages((prev) => applyMessageReadCache(prev));
  }, [applyMessageReadCache, user?.id]);

  const loadNotificationReadCache = useCallback(async () => {
    if (!user?.id) return;
    const key = getNotificationReadKey(user.id);
    const raw = await AsyncStorage.getItem(key);
    const cachedIds = parseReadCache(raw);
    notificationReadRef.current = new Set(cachedIds);
    setNotifications((prev) => applyNotificationReadCache(prev));
  }, [applyNotificationReadCache, user?.id]);

  useEffect(() => {
    bootstrapAppliedRef.current = false;
  }, [user?.id, user?.login]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      messageReadRef.current = new Set();
      notificationReadRef.current = new Set();
      return;
    }
    loadMessageReadCache();
    loadNotificationReadCache();
  }, [isAuthenticated, loadMessageReadCache, loadNotificationReadCache, user?.id]);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (!user?.id && !user?.login && !hasBootstrapData && !hasCredentials) {
      setHistory([]);
      setNotifications([]);
      setMessages([]);
      setCoursesData([]);
      setChildrenData([]);
      if (!silent) setLoading(false);
      return;
    }

    if (!silent) {
      setLoading(true);
    }

    try {
      if (hasBootstrapData && !bootstrapAppliedRef.current) {
        const bootstrapChildren = bootstrap.children ?? [];
        const { nameMap, classMap } = buildStudentMaps(bootstrapChildren);
        const processedBootstrapTimeline = processTimelineItems(bootstrap.timeline ?? [], nameMap, classMap);
        const processedBootstrapCourses = processCoursesItems(bootstrap.courses ?? [], nameMap);
        const parsedBootstrap = parseTimeline(processedBootstrapTimeline, bootstrapChildren);
        historySigRef.current = signature(parsedBootstrap.events);
        setHistory(parsedBootstrap.events);
        const bootstrapNotifications = applyNotificationReadCache(parsedBootstrap.notifications);
        notifSigRef.current = signature(bootstrapNotifications);
        setNotifications(bootstrapNotifications);
        const bootstrapMessages = applyMessageReadCache(parsedBootstrap.messages);
        msgSigRef.current = signature(bootstrapMessages);
        setMessages(bootstrapMessages);
        setCoursesData(processedBootstrapCourses ?? []);
        setChildrenData(bootstrapChildren);
        bootstrapAppliedRef.current = true;
      }

      let timelineData = [];
      let childrenList = [];
      let coursesList = [];

      if (hasCredentials) {
        const dashboardData = await fetchDashboard(credentials);
        timelineData = dashboardData?.timeline ?? [];
        childrenList = dashboardData?.children ?? [];
        coursesList = dashboardData?.courses ?? [];
      } else {
        const shouldFetchTimeline = !!user?.login;
        const shouldFetchChildren = !!user?.id;
        if (!shouldFetchTimeline && !shouldFetchChildren) {
          setError(undefined);
          return;
        }

        const response = await Promise.all([
          shouldFetchTimeline ? fetchTimeline(user.login) : Promise.resolve([]),
          shouldFetchChildren ? fetchChildren(user.id) : Promise.resolve([]),
        ]);
        timelineData = response[0] ?? [];
        childrenList = response[1] ?? [];
      }

      const resolvedChildren = childrenList?.length
        ? childrenList
        : (bootstrap?.children?.length ? bootstrap.children : []);
      const resolvedTimeline = timelineData?.length
        ? timelineData
        : (bootstrap?.timeline?.length ? bootstrap.timeline : []);
      const resolvedCourses = coursesList?.length
        ? coursesList
        : (bootstrap?.courses?.length ? bootstrap.courses : []);

      const { nameMap, classMap } = buildStudentMaps(resolvedChildren);
      const processedTimeline = processTimelineItems(resolvedTimeline, nameMap, classMap);
      const processedCourses = processCoursesItems(resolvedCourses, nameMap);

      const parsed = parseTimeline(processedTimeline, resolvedChildren);

      historySigRef.current = signature(parsed.events);
      setHistory(parsed.events);

      const nextNotifications = applyNotificationReadCache(parsed.notifications);
      notifSigRef.current = signature(nextNotifications);
      setNotifications(nextNotifications);

      const nextMessages = applyMessageReadCache(parsed.messages);
      msgSigRef.current = signature(nextMessages);
      setMessages(nextMessages);

      setCoursesData(processedCourses ?? []);
      setChildrenData(resolvedChildren ?? []);

      const changes = [];
      if (parsed.events.length) changes.push('eventos');
      if (parsed.notifications.length) changes.push('notificações');
      if (parsed.messages.length) changes.push('mensagens');

      if (changes.length && appStateRef.current !== 'active' && canNotify) {
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Atualização na escola',
            body: `Novas ${changes.join(', ')} disponíveis.`,
          },
          trigger: null,
        }).catch(() => {});
      }

      setError(undefined);
    } catch (err) {
      setError(err);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [
    applyMessageReadCache,
    applyNotificationReadCache,
    bootstrap,
    canNotify,
    credentials,
    hasBootstrapData,
    hasCredentials,
    user?.id,
    user?.login,
  ]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      appStateRef.current = nextState;
      if (nextState === 'active' && isAuthenticated) {
        loadDashboard({ silent: false });
      }
    });
    return () => sub.remove();
  }, [isAuthenticated, loadDashboard]);

  useEffect(() => {
    if (canNotify) {
      Notifications.setNotificationChannelAsync('default', {
        name: 'Atualizações',
      }).catch(() => {});
    }
  }, [canNotify]);

  useEffect(() => {
    if (isAuthenticated && (user?.id || user?.login || hasBootstrapData || hasCredentials)) {
      loadDashboard({ silent: false });
    } else {
      setHistory([]);
      setNotifications([]);
      setMessages([]);
      setCoursesData([]);
      setChildrenData([]);
      setLoading(false);
    }
  }, [hasBootstrapData, hasCredentials, isAuthenticated, loadDashboard, user?.id, user?.login]);

  useEffect(() => {
    if (!isAuthenticated || (!user?.id && !user?.login && !hasCredentials)) {
      return undefined;
    }
    const interval = setInterval(() => {
      loadDashboard({ silent: true });
    }, 10000);
    return () => clearInterval(interval);
  }, [hasCredentials, isAuthenticated, loadDashboard, user?.id, user?.login]);

  const children = useMemo(() => buildChildren(history, childrenData), [history, childrenData]);

  useEffect(() => {
    if (!children.length) {
      setSelectedChildId(undefined);
      return;
    }
    if (!selectedChildId || !children.some((child) => child.id === selectedChildId)) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const filteredHistory = useMemo(() => {
    if (!selectedChildId) return history;
    const selectedKey = selectedChildId.toString();
    return history.filter((item) => matchesSelectedChild(item, selectedKey));
  }, [history, selectedChildId]);

  const accessHistory = useMemo(
    () => filteredHistory.filter((item) => !isCourseEvent(item)),
    [filteredHistory]
  );

  const courseHistory = useMemo(() => {
    const list = filteredHistory
      .filter((item) => isCourseEvent(item))
      .map((item, index) => ({
        id: item.id ?? `curso-evento-${index}`,
        courseName:
          item.nome_curso ??
          item.detalhe_secundario ??
          item.categoria ??
          item.category ??
          'Curso',
        studentName: item.aluno_nome ?? item.nome_aluno ?? item.nome ?? 'Aluno',
        direction: item.detalhe_principal ?? item.direcao ?? 'Acesso',
        equipment: item.equipamento ?? item.detalhe_secundario ?? '',
        timestamp: item.data_hora,
      }));
    return list.sort((a, b) => dayjs(b.timestamp ?? 0).valueOf() - dayjs(a.timestamp ?? 0).valueOf());
  }, [filteredHistory]);

  const derivedCourses = useMemo(() => {
    const byName = {};
    filteredHistory
      .filter((item) => isCourseEvent(item))
      .forEach((item) => {
        const name =
          item.nome_curso ??
          item.courseName ??
          item.detalhe_secundario ??
          item.categoria ??
          item.category ??
          'Curso';
        const normalized = normalizeText(name);
        const key = normalized || item.id || 'curso';
        const prev = byName[key];
        if (!prev || dayjs(item.data_hora).isAfter(prev.lastEvent)) {
          byName[key] = {
            id: item.id ?? key,
            name,
            detail: item.detalhe_principal ?? item.detalhe ?? '',
            lastEvent: item.data_hora,
          };
        }
      });
    return Object.values(byName).sort((a, b) => (dayjs(b.lastEvent).isAfter(a.lastEvent) ? 1 : -1));
  }, [filteredHistory]);

  const courses = useMemo(() => {
    if (!coursesData.length) return derivedCourses;
    const selectedKey = selectedChildId ? selectedChildId.toString() : '';
    const byName = {};

    coursesData.forEach((course, index) => {
      const courseStudentId =
        course.aluno_id_processado ??
        course.aluno_id ??
        course.student_id ??
        course.id_aluno ??
        null;
      if (selectedKey) {
        if (courseStudentId == null) return;
        if (courseStudentId.toString() !== selectedKey) return;
      }

      const name = course.curso ?? course.nome_curso ?? course.name ?? course.titulo ?? 'Curso';
      const detail = course.descricao ?? course.detalhe ?? course.description ?? '';
      const lastEvent =
        course.ultima_presenca ??
        course.data_hora ??
        course.updated_at ??
        course.last_event ??
        null;
      const key = name || course.id || `curso-${index}`;
      const prev = byName[key];
      if (!prev || (lastEvent && dayjs(lastEvent).isAfter(prev.lastEvent))) {
        byName[key] = {
          id: course.id ?? key,
          name,
          detail,
          lastEvent,
        };
      }
    });

    const list = Object.values(byName).sort((a, b) => (dayjs(b.lastEvent).isAfter(a.lastEvent) ? 1 : -1));
    return list.length ? list : derivedCourses;
  }, [coursesData, derivedCourses, selectedChildId]);

  const registrationById = useMemo(() => {
    const map = {};
    children.forEach((child) => {
      if (child.studentId != null) {
        map[child.studentId.toString()] = child.registration;
      }
    });
    return map;
  }, [children]);

  const schedule = useMemo(() => {
    const sorted = [...accessHistory].sort(
      (a, b) => dayjs(b.data_hora).valueOf() - dayjs(a.data_hora).valueOf()
    );
    return sorted.map((item, index) => {
      const localTime = normalizeTime(item.data_hora);
      const studentKey = item.studentId != null ? item.studentId.toString() : '';
      const registration = studentKey ? registrationById[studentKey] : null;
      const direction = item.direcao ?? 'Evento';
      const equipment = item.equipamento ?? 'Dispositivo';
      const studentName = item.aluno_nome ?? item.nome_aluno ?? item.nome ?? 'Aluno';
      return {
        id: item.id ?? `ev-${index}`,
        time: localTime.format('HH:mm'),
        dateKey: localTime.format('YYYY-MM-DD'),
        dateTime: localTime.toISOString(),
        studentName,
        direction,
        equipment,
        registration,
        type: normalizeText(direction).includes('saida') ? 'exit' : 'check',
      };
    });
  }, [accessHistory, registrationById]);


  const summary = useMemo(() => {
    const todayKey = dayjs().format('YYYY-MM-DD');
    const eventsToday = accessHistory
      .filter((item) => normalizeTime(item.data_hora).format('YYYY-MM-DD') === todayKey)
      .sort((a, b) => dayjs(b.data_hora).valueOf() - dayjs(a.data_hora).valueOf());

    const entriesToday = eventsToday.filter((item) => normalizeText(item.direcao).includes('entrada'));
    const exitsToday = eventsToday.filter((item) => normalizeText(item.direcao).includes('saida'));

    const latestEntry = entriesToday[0];
    const latestExit = exitsToday[0];

    return [
      {
        id: 'entries',
        label: 'Entradas',
        value: latestEntry ? normalizeTime(latestEntry.data_hora).format('HH:mm') : '-',
        helper: latestEntry ? latestEntry.equipamento || 'Equipamento não informado' : 'Sem registros hoje',
        tone: 'success',
      },
      {
        id: 'exits',
        label: 'Saídas',
        value: latestExit ? normalizeTime(latestExit.data_hora).format('HH:mm') : '-',
        helper: latestExit ? latestExit.equipamento || 'Equipamento não informado' : 'Sem registros hoje',
        tone: 'warning',
      },
      {
        id: 'school',
        label: 'Unidade',
        value: user?.schoolName ?? '-',
        helper: `Filhos: ${children.length}`,
        tone: 'info',
      },
    ];
  }, [accessHistory, children.length, user?.schoolName]);


  const releaseHistory = useMemo(
    () =>
      accessHistory.map((item, index) => ({
        id: item.id ?? `rh-${index}`,
        requestedAt: normalizeTime(item.data_hora).toISOString(),
        releasedAt: normalizeTime(item.data_hora).toISOString(),
        gate: item.equipamento ?? 'Dispositivo',
        method: item.direcao ?? 'Evento',
        status: 'Registrado',
      })),
    [accessHistory]
  );

  const scopedNotifications = useMemo(() => {
    if (!selectedChildId) return notifications;
    const selectedKey = selectedChildId.toString();
    return notifications.filter((item) => matchesSelectedChild(item, selectedKey));
  }, [notifications, selectedChildId]);

  const scopedMessages = useMemo(() => {
    if (!selectedChildId) return messages;
    const selectedKey = selectedChildId.toString();
    return messages.filter((item) => matchesSelectedChild(item, selectedKey));
  }, [messages, selectedChildId]);

  const dashboard = useMemo(
    () => ({
      parent: { name: user?.name, email: user?.login, phone: '', schoolName: user?.schoolName },
      student: children.find((c) => c.id === selectedChildId) ?? children[0],
      children,
      schedule,
      notifications: scopedNotifications,
      messages: scopedMessages,
      summary,
      releaseHistory,
      courses,
      courseHistory,
    }),
    [
      children,
      courseHistory,
      courses,
      releaseHistory,
      schedule,
      scopedMessages,
      scopedNotifications,
      selectedChildId,
      summary,
      user?.login,
      user?.name,
      user?.schoolName,
    ]
  );

  const handleReleaseAccess = useCallback(async () => {
    setReleaseState({ status: 'error', message: 'Liberação via app não está disponível neste ambiente.' });
  }, []);

  const resetReleaseState = useCallback(() => setReleaseState(baseReleaseState), []);

  const selectChild = useCallback((childId) => setSelectedChildId(childId), []);

  const latestNotifications = useMemo(() => scopedNotifications.slice(0, 3) ?? [], [scopedNotifications]);
  const unreadMessages = useMemo(() => scopedMessages.filter((message) => message.unread) ?? [], [scopedMessages]);

  const markMessageRead = useCallback(
    async (messageId) => {
      const targetId = messageId != null ? messageId.toString() : '';
      if (!targetId) return;

      setMessages((prev) =>
        prev.map((m) => (m.id != null && m.id.toString() === targetId ? { ...m, unread: false } : m))
      );

      const nextCache = new Set(messageReadRef.current);
      nextCache.add(targetId);
      messageReadRef.current = nextCache;
      persistMessageReadCache(nextCache).catch(() => {});

      try {
        await markMessageAsRead(messageId);
      } catch (err) {
        // Mantem leitura local mesmo se o backend falhar.
      }
    },
    [persistMessageReadCache]
  );

  const markNotificationRead = useCallback(
    async (notificationId) => {
      const targetId = notificationId != null ? notificationId.toString() : '';
      setNotifications((prev) =>
        prev.map((n) => (n.id != null && n.id.toString() === targetId ? { ...n, read: true } : n))
      );
      if (targetId) {
        const nextCache = new Set(notificationReadRef.current);
        nextCache.add(targetId);
        notificationReadRef.current = nextCache;
        persistNotificationReadCache(nextCache).catch(() => {});
      }
      if (user?.id) {
        try {
          await markNotificationAsRead({ responsavelId: user.id, notificationId });
        } catch (err) {
          // Mantem leitura local mesmo se o backend falhar.
        }
      }
    },
    [persistNotificationReadCache, user?.id]
  );

  return {
    dashboard,
    loading,
    error,
    refresh: () => loadDashboard({ silent: false }),
    releaseState,
    handleReleaseAccess,
    resetReleaseState,
    latestNotifications,
    unreadMessages,
    releaseHistory,
    children,
    markMessageRead,
    markNotificationRead,
    selectedChildId,
    selectChild,
  };
}

