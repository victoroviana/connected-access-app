import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const PUSH_TOKEN_KEY = 'devicePushToken';

const isExpoToken = (value) =>
  typeof value === 'string' &&
  (value.startsWith('ExponentPushToken') || value.startsWith('ExpoPushToken'));

const getCachedToken = async () => {
  const raw = await AsyncStorage.getItem(PUSH_TOKEN_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.token && !isExpoToken(parsed.token)) return parsed.token;
  } catch (err) {
    return !isExpoToken(raw) ? raw : null;
  }
  return null;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  const isExpoGo = Constants?.appOwnership === 'expo';
  if (isExpoGo) {
    console.warn('Expo Go nao suporta token FCM. Use APK ou development build.');
    return null;
  }

  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices.');
    return null;
  }



  const cachedToken = await getCachedToken();
  if (cachedToken) {
    return cachedToken;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Permissao para notificacoes nao concedida.');
    return null;
  }

  const deviceToken = await Notifications.getDevicePushTokenAsync();
  const token = deviceToken?.data ?? null;



  if (token) {
    await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);
  }
  return token;
}

export const notificationResponseRoutes = {
  message: 'Notificacoes',
  notification: 'Notificacoes',
};
