
import * as SecureStore from 'expo-secure-store';

import {
  getUserById,
} from '../database/database';

const SESSION_KEY =
  'stash_session_user_id';

/* =========================================================
   GUARDAR SESIÓN
   ========================================================= */

export async function saveSession(
  userId: number
) {
  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0
  ) {
    throw new Error(
      'El identificador del usuario no es válido.'
    );
  }

  const user =
    await getUserById(userId);

  if (!user) {
    throw new Error(
      'El usuario no existe.'
    );
  }

  await SecureStore.setItemAsync(
    SESSION_KEY,
    userId.toString()
  );

  // Recuperar los recordatorios del usuario.

  try {
    const {
      initializeNotifications,
      syncNotificationSettings,
    } = await import('./notifications');

    await initializeNotifications();

    await syncNotificationSettings();

  } catch (error) {
    console.error(
      'Error al recuperar notificaciones:',
      error
    );
  }
}

/* =========================================================
   OBTENER Y VALIDAR SESIÓN
   ========================================================= */

export async function getSessionUserId():
  Promise<number | null> {

  const value =
    await SecureStore.getItemAsync(
      SESSION_KEY
    );

  if (!value) {
    return null;
  }

  const userId =
    Number(value);

  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0
  ) {
    await clearSession();
    return null;
  }

  const user =
    await getUserById(userId);

  if (!user) {
    console.log(
      'Sesión inválida. El usuario no existe en SQLite.'
    );

    await clearSession();

    return null;
  }

  return userId;
}

/* =========================================================
   CERRAR SESIÓN
   ========================================================= */

export async function clearSession() {
  await SecureStore.deleteItemAsync(
    SESSION_KEY
  );

  // Cancelar recordatorios del usuario anterior.

  try {
    const {
      cancelStashNotifications,
    } = await import('./notifications');

    await cancelStashNotifications();

  } catch (error) {
    console.error(
      'Error al cancelar notificaciones:',
      error
    );
  }
}
