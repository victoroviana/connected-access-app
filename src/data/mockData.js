export const parentProfile = {
  id: 'parent-001',
  name: 'Marina Costa',
  email: 'marina.costa@email.com',
  phone: '+55 11 98765-4321',
  relation: 'Mãe',
  photo: null,
  lastLogin: '2025-11-14T12:10:00-03:00',
};

export const childrenProfiles = [
  {
    id: 'student-342',
    name: 'Lívia Costa',
    grade: '6º ano B',
    shift: 'Integral',
    room: 'Sala 12',
    guardian: 'Prof. Bianca Teixeira',
    gate: 'Portaria Principal',
    lastCheckIn: '2025-11-14T07:32:00-03:00',
    lastCheckpoint: 'Almoço servido às 12:05',
    status: 'No campus',
  },
  {
    id: 'student-512',
    name: 'Pedro Costa',
    grade: '3º ano A',
    shift: 'Manhã',
    room: 'Sala 4',
    guardian: 'Prof. Daniel Ribeiro',
    gate: 'Portaria Principal',
    lastCheckIn: '2025-11-14T07:10:00-03:00',
    lastCheckpoint: 'Educação física às 09:10',
    status: 'No campus',
  },
];

export const scheduleItems = [
  { id: 'sc-01', time: '07:30', label: 'Entrada confirmada', type: 'check' },
  { id: 'sc-02', time: '09:40', label: 'Recreio supervisionado', type: 'info' },
  { id: 'sc-03', time: '12:00', label: 'Almoço servido', type: 'meal' },
  { id: 'sc-04', time: '15:30', label: 'Saída padrão', type: 'exit' },
];

export const notificationsMock = [
  {
    id: 'nt-01',
    type: 'alert',
    title: 'Saída antecipada liberada',
    description: 'Coordenador autorizou saída às 15:00 quando o responsável chegar.',
    timestamp: '2025-11-14T13:35:00-03:00',
    read: false,
  },
  {
    id: 'nt-02',
    type: 'info',
    title: 'Atividade extracurricular',
    description: 'Robótica acontecerá amanhã, confirme presença do aluno.',
    timestamp: '2025-11-14T09:10:00-03:00',
    read: false,
  },
  {
    id: 'nt-03',
    type: 'success',
    title: 'Lívia entrou na escola',
    description: 'Check-in registrado na portaria principal.',
    timestamp: '2025-11-14T07:32:00-03:00',
    read: true,
  },
];

export const messagesMock = [
  {
    id: 'msg-01',
    sender: 'Coordenação',
    preview: 'Bom dia! Hoje teremos reunião rápida às 17h.',
    timestamp: '2025-11-14T10:12:00-03:00',
    unread: true,
  },
  {
    id: 'msg-02',
    sender: 'Prof. Bianca',
    preview: 'Lívia apresentou ótimo desempenho na avaliação de matemática.',
    timestamp: '2025-11-13T18:05:00-03:00',
    unread: false,
  },
];

export const releaseHistoryMock = [
  {
    id: 'rel-01',
    requestedAt: '2025-11-14T15:20:00-03:00',
    releasedAt: '2025-11-14T15:23:00-03:00',
    gate: 'Portaria Principal',
    method: 'App',
    status: 'Liberado',
  },
  {
    id: 'rel-02',
    requestedAt: '2025-11-13T17:45:00-03:00',
    releasedAt: '2025-11-13T17:49:00-03:00',
    gate: 'Portaria Principal',
    method: 'App',
    status: 'Liberado',
  },
  {
    id: 'rel-03',
    requestedAt: '2025-11-12T16:10:00-03:00',
    releasedAt: '2025-11-12T16:12:00-03:00',
    gate: 'Portaria Secundária',
    method: 'Secretaria',
    status: 'Pendente',
  },
];

export const summaryTiles = [
  { id: 'arrival', label: 'Chegada', value: '07:32', helper: 'Portaria principal', tone: 'success' },
  { id: 'classes', label: 'Aulas hoje', value: '5', helper: 'Ciências inicia agora', tone: 'info' },
  { id: 'activities', label: 'Atividades', value: '2', helper: 'Robótica • Judô', tone: 'accent' },
];

export const dashboardMock = {
  parent: parentProfile,
  student: childrenProfiles[0],
  children: childrenProfiles,
  schedule: scheduleItems,
  notifications: notificationsMock,
  messages: messagesMock,
  summary: summaryTiles,
  releaseHistory: releaseHistoryMock,
};
