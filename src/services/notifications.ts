
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { getSessionUserId } from './session';

// Mostrar notificaciones mientras STASH está abierta.

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/* =========================================================
   PREFERENCIAS
   ========================================================= */

export type NotificationSettings = {
  dailyEnabled: boolean;
  dailyHour: number;
  dailyMinute: number;

  weeklyEnabled: boolean;
  weeklyWeekday: number;
  weeklyHour: number;
  weeklyMinute: number;

  savingsEnabled: boolean;
  savingsWeekday: number;
  savingsHour: number;
  savingsMinute: number;
};

export const DEFAULT_NOTIFICATION_SETTINGS:
  NotificationSettings = {
    dailyEnabled: true,
    dailyHour: 18,
    dailyMinute: 0,

    weeklyEnabled: true,
    weeklyWeekday: 1,
    weeklyHour: 18,
    weeklyMinute: 0,

    savingsEnabled: true,
    savingsWeekday: 4,
    savingsHour: 18,
    savingsMinute: 0,
  };

const CHANNEL_ID = 'stash-reminders';

const NOTIFICATION_PERMISSION_KEY =
  'stash_notification_permission_requested';

/* =========================================================
   ALMACENAMIENTO
   ========================================================= */

async function getStorageKey() {
  const userId = await getSessionUserId();

  if (!userId) {
    throw new Error(
      'No hay una sesión activa.'
    );
  }

  return `stash_notifications_${userId}`;
}

/* =========================================================
   CANAL DE ANDROID
   ========================================================= */

export async function configureNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      CHANNEL_ID,
      {
        name: 'Recordatorios de STASH',

        description:
          'Recordatorios de gastos, ahorro y resumen semanal',

        importance:
          Notifications.AndroidImportance.HIGH,

        vibrationPattern: [
          0, 250, 250, 250,
        ],

        lightColor: '#E96A9D',
      }
    );
  }
}

/* =========================================================
   PERMISOS
   ========================================================= */

export async function hasNotificationPermissions() {
  if (Platform.OS === 'web') {
    return false;
  }

  const permissions =
    await Notifications.getPermissionsAsync();

  return (
    permissions.granted ||
    permissions.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function requestNotificationPermissions() {
  if (Platform.OS === 'web') {
    return false;
  }

  await configureNotifications();

  const current =
    await Notifications.getPermissionsAsync();

  if (
    current.granted ||
    current.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }

  if (!current.canAskAgain) {
    return false;
  }

  const requested =
    await Notifications.requestPermissionsAsync();

  return (
    requested.granted ||
    requested.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

/* =========================================================
   OBTENER PREFERENCIAS
   ========================================================= */

export async function getNotificationSettings():
  Promise<NotificationSettings> {

  const key = await getStorageKey();

  const stored =
    await SecureStore.getItemAsync(key);

  if (!stored) {
    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
    };
  }

  try {
    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...JSON.parse(stored),
    };
  } catch {
    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
    };
  }
}

/* =========================================================
   CANCELAR NOTIFICACIONES
   ========================================================= */

export async function cancelStashNotifications() {
  if (Platform.OS === 'web') {
    return;
  }

  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  for (const notification of scheduled) {
    const data =
      notification.content.data;

    if (data?.stashNotificationType) {
      await Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      );
    }
  }
}

/* =========================================================
   PROGRAMAR RECORDATORIOS
   ========================================================= */

async function scheduleReminder(
  type: 'daily' | 'weekly' | 'savings',
  title: string,
  body: string,
  hour: number,
  minute: number,
  weekday?: number
) {
  const trigger =
    weekday === undefined
      ? {
          type:
            Notifications.SchedulableTriggerInputTypes.DAILY,

          hour,
          minute,

          ...(Platform.OS === 'android'
            ? { channelId: CHANNEL_ID }
            : {}),
        }
      : {
          type:
            Notifications.SchedulableTriggerInputTypes.WEEKLY,

          weekday,
          hour,
          minute,

          ...(Platform.OS === 'android'
            ? { channelId: CHANNEL_ID }
            : {}),
        };

  await Notifications.scheduleNotificationAsync({
    identifier: `stash-reminder-${type}`,

    content: {
      title,
      body,
      sound: true,

      data: {
        stashNotificationType: type,
      },
    },

    trigger:
      trigger as Notifications.NotificationTriggerInput,
  });
}

/* =========================================================
   VALIDAR HORARIOS
   ========================================================= */

function validateSettings(
  settings: NotificationSettings
) {
  const values = [
    settings.dailyHour,
    settings.dailyMinute,
    settings.weeklyHour,
    settings.weeklyMinute,
    settings.weeklyWeekday,
    settings.savingsHour,
    settings.savingsMinute,
    settings.savingsWeekday,
  ];

  if (
    values.some(
      value => !Number.isInteger(value)
    ) ||

    settings.dailyHour < 0 ||
    settings.dailyHour > 23 ||

    settings.weeklyHour < 0 ||
    settings.weeklyHour > 23 ||

    settings.savingsHour < 0 ||
    settings.savingsHour > 23 ||

    settings.dailyMinute < 0 ||
    settings.dailyMinute > 59 ||

    settings.weeklyMinute < 0 ||
    settings.weeklyMinute > 59 ||

    settings.savingsMinute < 0 ||
    settings.savingsMinute > 59 ||

    settings.weeklyWeekday < 1 ||
    settings.weeklyWeekday > 7 ||

    settings.savingsWeekday < 1 ||
    settings.savingsWeekday > 7
  ) {
    throw new Error(
      'La configuración de horarios no es válida.'
    );
  }
}

/* =========================================================
   APLICAR RECORDATORIOS
   ========================================================= */

async function applyNotificationSettings(
  settings: NotificationSettings
) {
  if (Platform.OS === 'web') {
    return;
  }

  validateSettings(settings);

  await configureNotifications();

  await cancelStashNotifications();

  // RECORDATORIO DIARIO

  if (settings.dailyEnabled) {
    await scheduleReminder(
      'daily',

      '¡No olvides registrar tus gastos!',

      'Dedica un momento a actualizar tus movimientos de hoy.',

      settings.dailyHour,
      settings.dailyMinute
    );
  }

  // RESUMEN SEMANAL

  if (settings.weeklyEnabled) {
    await scheduleReminder(
      'weekly',

      '¡Es momento de revisar tus finanzas!',

      'Consulta tus movimientos y descubre cómo administraste tu dinero esta semana.',

      settings.weeklyHour,
      settings.weeklyMinute,
      settings.weeklyWeekday
    );
  }

  // RECORDATORIO DE AHORRO

  if (settings.savingsEnabled) {
    await scheduleReminder(
      'savings',

      '¡No olvides tus metas de ahorro!',

      'Un pequeño ahorro también te acerca a tus objetivos.',

      settings.savingsHour,
      settings.savingsMinute,
      settings.savingsWeekday
    );
  }
}

/* =========================================================
   GUARDAR PREFERENCIAS DESDE AJUSTES
   ========================================================= */

export async function saveNotificationSettings(
  settings: NotificationSettings
) {
  const key = await getStorageKey();

  validateSettings(settings);

  const hasEnabled =
    settings.dailyEnabled ||
    settings.weeklyEnabled ||
    settings.savingsEnabled;

  if (hasEnabled) {
    const permitted =
      await requestNotificationPermissions();

    if (!permitted) {
      throw new Error(
        'PERMISSION_DENIED'
      );
    }
  }

  await applyNotificationSettings(
    settings
  );

  await SecureStore.setItemAsync(
    key,
    JSON.stringify(settings)
  );
}

/* =========================================================
   SINCRONIZAR RECORDATORIOS AL INICIAR SESIÓN
   ========================================================= */

export async function syncNotificationSettings() {
  if (Platform.OS === 'web') {
    return;
  }

  const userId =
    await getSessionUserId();

  if (!userId) {
    await cancelStashNotifications();
    return;
  }

  const settings =
    await getNotificationSettings();

  const hasEnabled =
    settings.dailyEnabled ||
    settings.weeklyEnabled ||
    settings.savingsEnabled;

  if (!hasEnabled) {
    await cancelStashNotifications();
    return;
  }

  const permitted =
    await hasNotificationPermissions();

  if (!permitted) {
    await cancelStashNotifications();
    return;
  }

  await applyNotificationSettings(
    settings
  );

  const key =
    await getStorageKey();

  await SecureStore.setItemAsync(
    key,
    JSON.stringify(settings)
  );
}

/* =========================================================
   INICIALIZAR NOTIFICACIONES AL ABRIR STASH
   ========================================================= */

let initializationPromise:
  Promise<void> | null = null;

export function initializeNotifications():
  Promise<void> {

  if (Platform.OS === 'web') {
    return Promise.resolve();
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    try {
      await configureNotifications();

      const alreadyRequested =
        await SecureStore.getItemAsync(
          NOTIFICATION_PERMISSION_KEY
        );

      // Solicitar permisos la primera vez.

      if (!alreadyRequested) {
        await requestNotificationPermissions();

        await SecureStore.setItemAsync(
          NOTIFICATION_PERMISSION_KEY,
          'true'
        );
      }

      // Recuperar recordatorios si existe una sesión.

      await syncNotificationSettings();

    } catch (error) {
      console.error(
        'Error al inicializar notificaciones:',
        error
      );
    }
  })();

  return initializationPromise;
}
