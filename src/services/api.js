import { parentProfile, childrenProfiles, scheduleItems, notificationsMock, messagesMock, releaseHistoryMock, summaryTiles } from '../data/mockData';

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

let localMessages = [...messagesMock];

export async function fetchDashboard() {
  await wait(350);
  return {
    parent: parentProfile,
    student: childrenProfiles[0],
    children: childrenProfiles,
    schedule: scheduleItems,
    notifications: notificationsMock,
    messages: localMessages,
    summary: summaryTiles,
    releaseHistory: releaseHistoryMock,
    fetchedAt: new Date().toISOString(),
  };
}

export async function markMessageAsRead(messageId) {
  localMessages = localMessages.map((message) =>
    message.id === messageId ? { ...message, unread: false } : message,
  );
  return localMessages.find((message) => message.id === messageId);
}

export async function requestReleaseAccess(studentId) {
  await wait(650);
  if (!studentId) {
    throw new Error('Aluno inválido para solicitação.');
  }

  return {
    releaseId: `rel-${Date.now()}`,
    studentId,
    requestedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    gate: 'Portaria Principal',
  };
}
