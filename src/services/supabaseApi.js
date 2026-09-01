import md5 from 'crypto-js/md5';
import dayjs from '../utils/datetime';
import { supabase } from './supabaseClient';

const normalizeFlag = (value) => {
  if (value == null) return false;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  const normalized = value.toString().trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 't' || normalized === 'sim';
};

const mapUserFromLogin = ({ row, loginValue, schoolIdValue, fallbackSchool }) => {
  const responsavelId = row?.id ?? row?.responsavel_id ?? row?.id_responsavel ?? row?.responsavelId ?? null;
  const trocaSenhaRaw =
    row?.troca_senha ??
    row?.trocaSenha ??
    row?.must_change_password ??
    row?.mustChangePassword ??
    null;
  return {
    id: responsavelId,
    name: row?.nome_responsavel ?? row?.nome ?? row?.name,
    schoolName: row?.escola_nome ?? row?.school_name ?? row?.schoolName ?? fallbackSchool,
    schoolId: row?.escola_id ?? row?.school_id ?? row?.schoolId ?? schoolIdValue,
    sessionToken: row?.token_sessao ?? row?.session_token ?? row?.sessionToken,
    login: loginValue,
    trocaSenha: normalizeFlag(trocaSenhaRaw),
    troca_senha: trocaSenhaRaw,
  };
};

export async function fetchSchools() {
  const { data, error } = await supabase.rpc('api_listar_escolas', {});
  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar escolas.');
  }
  return data ?? [];
}

export async function resolveSchoolByCode(code) {
  const value = (code ?? '').toString().trim();
  const { data, error } = await supabase.rpc('api_resolver_escola', { p_codigo: value });
  if (error) {
    throw new Error(error.message ?? 'Falha ao resolver escola.');
  }
  if (!data) {
    throw new Error('Código inválido ou escola inativa.');
  }
  return data;
}

export async function loginResponsible({ schoolId, login, password }) {
  const passwordHash = md5(password ?? '').toString();
  const loginValue = (login ?? '').toString().trim();
  const schoolIdValue = Number.parseInt((schoolId ?? '').toString().trim(), 10);
  const credentials = { schoolId: schoolIdValue, login: loginValue, passwordHash };

  if (Number.isNaN(schoolIdValue)) {
    throw new Error('Selecione uma escola válida.');
  }

  const { data, error } = await supabase.rpc('api_login_responsavel', {
    p_escola_id: schoolIdValue,
    p_login_app: loginValue,
    p_senha_hash: passwordHash,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao autenticar.');
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      throw new Error('Credenciais inválidas para esta escola.');
    }
    return { user: mapUserFromLogin({ row: data[0], loginValue, schoolIdValue }), credentials };
  }

  if (data && typeof data === 'object') {
    if (Object.prototype.hasOwnProperty.call(data, 'success') && !data.success) {
      throw new Error(data.message ?? 'Credenciais inválidas para esta escola.');
    }
    const userRow = data.user ?? data.usuario ?? data.responsavel ?? {};
    const mergedUserRow = {
      ...userRow,
      escola_nome: userRow.escola_nome ?? data.escola_nome ?? data.school_name ?? data.schoolName,
      escola_id: userRow.escola_id ?? data.escola_id ?? data.school_id ?? data.schoolId,
      troca_senha:
        userRow.troca_senha ??
        data.troca_senha ??
        data.trocaSenha ??
        data.must_change_password ??
        data.mustChangePassword,
    };
    return {
      user: mapUserFromLogin({ row: mergedUserRow, loginValue, schoolIdValue }),
      children: data.children ?? data.alunos ?? [],
      timeline: data.timeline ?? data.historico ?? [],
      courses: data.courses ?? data.cursos ?? [],
      credentials,
    };
  }

  throw new Error('Resposta inválida do servidor.');
}

export async function fetchDashboard({ schoolId, login, passwordHash }) {
  const schoolIdValue = Number.parseInt((schoolId ?? '').toString().trim(), 10);
  const loginValue = (login ?? '').toString().trim();

  if (Number.isNaN(schoolIdValue) || !loginValue || !passwordHash) {
    throw new Error('Credenciais incompletas para atualizar os dados.');
  }

  const { data, error } = await supabase.rpc('api_login_responsavel', {
    p_escola_id: schoolIdValue,
    p_login_app: loginValue,
    p_senha_hash: passwordHash,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao atualizar dados.');
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      throw new Error('Credenciais inválidas para esta escola.');
    }
    return {
      user: mapUserFromLogin({ row: data[0], loginValue, schoolIdValue }),
      children: [],
      timeline: [],
      courses: [],
    };
  }

  if (data && typeof data === 'object') {
    if (Object.prototype.hasOwnProperty.call(data, 'success') && !data.success) {
      throw new Error(data.message ?? 'Falha ao atualizar dados.');
    }
    const userRow = data.user ?? data.usuario ?? data.responsavel ?? {};
    const mergedUserRow = {
      ...userRow,
      escola_nome: userRow.escola_nome ?? data.escola_nome ?? data.school_name ?? data.schoolName,
      escola_id: userRow.escola_id ?? data.escola_id ?? data.school_id ?? data.schoolId,
      troca_senha:
        userRow.troca_senha ??
        data.troca_senha ??
        data.trocaSenha ??
        data.must_change_password ??
        data.mustChangePassword,
    };
    return {
      user: mapUserFromLogin({
        row: mergedUserRow,
        loginValue,
        schoolIdValue,
        fallbackSchool: data.escola_nome ?? data.school_name ?? data.schoolName,
      }),
      children: data.children ?? data.alunos ?? [],
      timeline: data.timeline ?? data.historico ?? [],
      courses: data.courses ?? data.cursos ?? [],
    };
  }

  throw new Error('Resposta inválida do servidor.');
}

export async function fetchHistory(responsavelId) {
  const { data, error } = await supabase.rpc('api_buscar_historico', {
    p_responsavel_id: responsavelId,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar histórico.');
  }

  return (data ?? []).map((item, index) => ({
    ...item,
    studentId: item.aluno_id ?? item.student_id ?? null,
    id: `${item.id ?? index}-${item.data_hora}`,
    childId:
      (item.aluno_id != null ? item.aluno_id.toString() : '') ||
      (item.student_id != null ? item.student_id.toString() : '') ||
      `${(item.aluno_nome ?? '').trim().toLowerCase()}-${(item.turma ?? '').trim().toLowerCase()}`,
    timeLabel: dayjs(item.data_hora).format('HH:mm'),
    category: item.categoria,
    courseName: item.nome_curso,
    detail: item.detalhe,
  }));
}

export async function fetchNotifications(responsavelId) {
  const { data, error } = await supabase.rpc('api_buscar_notificacoes', {
    p_responsavel_id: responsavelId,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar notificações.');
  }

  return (data ?? []).map((item, index) => ({
    id: `${item.id ?? index}`,
    type: 'info',
    title: item.titulo ?? 'Notificação',
    description: item.conteudo ?? '',
    timestamp: item.data_hora,
    read: item.lida === true,
    target: item.turma_alvo,
    escola: item.escola_nome,
  }));
}

export async function fetchTimeline(loginApp) {
  const { data, error } = await supabase.rpc('api_buscar_timeline_responsavel', {
    p_login_app: loginApp,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar timeline.');
  }

  return data ?? [];
}

export async function fetchMessages(responsavelId) {
  const { data, error } = await supabase.rpc('api_buscar_mensagens', {
    p_responsavel_id: responsavelId,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar mensagens.');
  }

  return (data ?? []).map((item, index) => ({
    id: `${item.id ?? index}`,
    sender: item.aluno_nome ?? 'Escola',
    preview: item.titulo ?? '',
    fullMessage: item.conteudo ?? item.titulo ?? '',
    timestamp: item.data_hora,
    unread: item.lida === false,
  }));
}

export async function fetchChildren(responsavelId) {
  const { data, error } = await supabase.rpc('api_buscar_alunos_responsavel', {
    p_responsavel_id: responsavelId,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao carregar alunos.');
  }

  return data ?? [];
}

export async function registerDeviceToken({ responsavelId, token }) {
  const responsavelValue = Number.parseInt((responsavelId ?? '').toString().trim(), 10);
  if (Number.isNaN(responsavelValue) || !token) {
    throw new Error('Dados insuficientes para registrar dispositivo.');
  }

  const { data, error } = await supabase.rpc('api_registrar_dispositivo', {
    p_responsavel_id: responsavelValue,
    p_fcm_token: token,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao registrar dispositivo.');
  }
  if (data && typeof data === 'object' && data.success === false) {
    throw new Error(data.message ?? 'Falha ao registrar dispositivo.');
  }
  return true;
}

export async function changePassword({ responsavelId, currentPassword, newPassword }) {
  const responsavelValue = Number.parseInt((responsavelId ?? '').toString().trim(), 10);
  if (Number.isNaN(responsavelValue) || !currentPassword || !newPassword) {
    throw new Error('Dados insuficientes para alterar a senha.');
  }

  const hashOld = md5(currentPassword ?? '').toString();
  const hashNew = md5(newPassword ?? '').toString();

  const { data, error } = await supabase.rpc('api_alterar_senha_responsavel', {
    p_responsavel_id: responsavelValue,
    p_senha_antiga_hash: hashOld,
    p_nova_senha_hash: hashNew,
  });

  if (error) {
    throw new Error(error.message ?? 'Falha ao alterar senha.');
  }

  const payload = Array.isArray(data) ? data[0] : data;
  if (payload && typeof payload === 'object' && payload.success === false) {
    throw new Error(payload.message ?? 'Senha atual incorreta ou erro.');
  }

  return true;
}

export async function markMessageAsRead(messageId) {
  const { error } = await supabase.rpc('api_marcar_mensagem_lida', { p_mensagem_id: messageId });
  if (error) {
    throw new Error(error.message ?? 'Falha ao atualizar mensagem.');
  }
  return true;
}

export async function markNotificationAsRead({ responsavelId, notificationId }) {
  const { error } = await supabase.rpc('api_marcar_notificacao_lida', {
    p_responsavel_id: responsavelId,
    p_notificacao_id: notificationId,
  });
  if (error) {
    throw new Error(error.message ?? 'Falha ao atualizar notificação.');
  }
  return true;
}
