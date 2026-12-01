
import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Switch,
  TextInput,
} from 'react-native';

import {
  ThemeName,
  themes,
} from '../theme/theme';

import {
  useTheme,
} from '../theme/ThemeContext';

import {
  getNotificationSettings,
  saveNotificationSettings,
  DEFAULT_NOTIFICATION_SETTINGS,
} from '../services/notifications';

import type {
  NotificationSettings,
} from '../services/notifications';

const THEME_OPTIONS: ThemeName[] = [
  'pink',
  'blue',
  'green',
  'purple',
  'yellow',
];

const WEEKDAYS = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export default function SettingsScreen() {
  const {
    theme,
    themeName,
    changeTheme,
    resetTheme,
  } = useTheme();

  // ESTADOS DE NOTIFICACIONES

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(
      DEFAULT_NOTIFICATION_SETTINGS
    );

  const [dailyTime, setDailyTime] = useState('18:00');
  const [weeklyTime, setWeeklyTime] = useState('18:00');
  const [savingsTime, setSavingsTime] = useState('18:00');

  const [loadingNotifications, setLoadingNotifications] =
    useState(true);

  const [savingNotifications, setSavingNotifications] =
    useState(false);

  // CARGAR PREFERENCIAS

  useEffect(() => {
    async function loadSettings() {
      try {
        const settings =
          await getNotificationSettings();

        setNotificationSettings(settings);

        setDailyTime(
          `${String(settings.dailyHour).padStart(2, '0')}:${String(settings.dailyMinute).padStart(2, '0')}`
        );

        setWeeklyTime(
          `${String(settings.weeklyHour).padStart(2, '0')}:${String(settings.weeklyMinute).padStart(2, '0')}`
        );

        setSavingsTime(
          `${String(settings.savingsHour).padStart(2, '0')}:${String(settings.savingsMinute).padStart(2, '0')}`
        );
      } catch (error) {
        console.error(
          'Error al cargar notificaciones:',
          error
        );

        Alert.alert(
          'Error',
          'No se pudieron cargar las preferencias de notificaciones.'
        );
      } finally {
        setLoadingNotifications(false);
      }
    }

    loadSettings();
  }, []);

  // ACTUALIZAR PREFERENCIAS

  function updateNotification<
    K extends keyof NotificationSettings
  >(
    key: K,
    value: NotificationSettings[K]
  ) {
    setNotificationSettings((previous: NotificationSettings) => ({
      ...previous,
      [key]: value,
    }));
  }

  // VALIDAR HORARIOS

  function parseTime(value: string) {
    const match =
      /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
        value
      );

    if (!match) {
      throw new Error(
        'Escribe una hora válida en formato HH:MM. Ejemplo: 18:00.'
      );
    }

    return {
      hour: Number(match[1]),
      minute: Number(match[2]),
    };
  }

  // CAMBIAR DÍA DE LA SEMANA

  function changeWeekday(
    key: 'weeklyWeekday' | 'savingsWeekday'
  ) {
    setNotificationSettings((previous: NotificationSettings) => ({
      ...previous,
      [key]:
        previous[key] === 7
          ? 1
          : previous[key] + 1,
    }));
  }

  // GUARDAR NOTIFICACIONES

  async function handleSaveNotifications() {
    try {
      setSavingNotifications(true);

      const daily = parseTime(dailyTime);
      const weekly = parseTime(weeklyTime);
      const savings = parseTime(savingsTime);

      const updatedSettings: NotificationSettings = {
        ...notificationSettings,

        dailyHour: daily.hour,
        dailyMinute: daily.minute,

        weeklyHour: weekly.hour,
        weeklyMinute: weekly.minute,

        savingsHour: savings.hour,
        savingsMinute: savings.minute,
      };

      await saveNotificationSettings(
        updatedSettings
      );

      setNotificationSettings(updatedSettings);

      Alert.alert(
        'Configuración guardada',
        'Tus recordatorios de STASH se actualizaron correctamente.'
      );
    } catch (error) {
      console.error(
        'Error al guardar notificaciones:',
        error
      );

      if (
        error instanceof Error &&
        error.message === 'PERMISSION_DENIED'
      ) {
        Alert.alert(
          'Permisos necesarios',
          'Debes permitir las notificaciones en tu dispositivo para activar los recordatorios.'
        );
      } else {
        Alert.alert(
          'No se pudo guardar',
          error instanceof Error
            ? error.message
            : 'Ocurrió un error al actualizar las notificaciones.'
        );
      }
    } finally {
      setSavingNotifications(false);
    }
  }

  // RESTABLECER APARIENCIA

  async function handleReset() {
    Alert.alert(
      'Restablecer apariencia',
      '¿Quieres volver al color rosa original de STASH?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Restablecer',
          onPress: async () => {
            await resetTheme();
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text
            style={[
              styles.back,
              { color: theme.text },
            ]}
          >
            ‹
          </Text>
        </Pressable>

        <Text
          style={[
            styles.title,
            { color: theme.text },
          ]}
        >
          Ajustes
        </Text>

        <View style={styles.headerSpace} />
      </View>

      <Text
        style={[
          styles.subtitle,
          { color: theme.mutedText },
        ]}
      >
        Personaliza STASH a tu gusto
      </Text>

      {/* APARIENCIA */}

      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text },
        ]}
      >
        Apariencia
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.cardTitle,
            { color: theme.text },
          ]}
        >
          Color de la interfaz
        </Text>

        <Text
          style={[
            styles.description,
            { color: theme.mutedText },
          ]}
        >
          Elige el color principal que quieres utilizar en STASH.
        </Text>

        <View style={styles.themeGrid}>
          {THEME_OPTIONS.map(option => {
            const optionTheme = themes[option];
            const selected = themeName === option;

            return (
              <Pressable
                key={option}
                style={[
                  styles.themeOption,
                  {
                    borderColor: selected
                      ? optionTheme.primary
                      : theme.border,
                    backgroundColor: selected
                      ? optionTheme.soft
                      : '#FFFFFF',
                  },
                ]}
                onPress={() => changeTheme(option)}
              >
                <View
                  style={[
                    styles.colorCircle,
                    {
                      backgroundColor:
                        optionTheme.primary,
                    },
                  ]}
                >
                  {selected && (
                    <Text style={styles.check}>
                      ✓
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.themeLabel,
                    {
                      color: selected
                        ? optionTheme.primary
                        : theme.text,
                    },
                    selected && styles.selectedLabel,
                  ]}
                >
                  {optionTheme.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* PREVISUALIZACIÓN */}

      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text },
        ]}
      >
        Vista previa
      </Text>

      <View
        style={[
          styles.previewCard,
          { backgroundColor: theme.pastel },
        ]}
      >
        <View style={styles.previewHeader}>
          <View
            style={[
              styles.previewAvatar,
              {
                backgroundColor: theme.soft,
                borderColor: theme.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.previewAvatarText,
                { color: theme.primary },
              ]}
            >
              S
            </Text>
          </View>

          <View>
            <Text
              style={[
                styles.previewTitle,
                { color: theme.text },
              ]}
            >
              STASH
            </Text>

            <Text
              style={[
                styles.previewSubtitle,
                { color: theme.mutedText },
              ]}
            >
              Tu dinero, organizado
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.previewButton,
            { backgroundColor: theme.primary },
          ]}
        >
          <Text style={styles.previewButtonText}>
            Botón principal
          </Text>
        </View>
      </View>

      {/* PREFERENCIAS */}

      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text },
        ]}
      >
        Preferencias
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.preferenceRow,
            { borderBottomColor: theme.border },
          ]}
        >
          <View>
            <Text
              style={[
                styles.preferenceTitle,
                { color: theme.text },
              ]}
            >
              Moneda
            </Text>

            <Text
              style={[
                styles.preferenceDescription,
                { color: theme.mutedText },
              ]}
            >
              Moneda utilizada en tus registros
            </Text>
          </View>

          <Text
            style={[
              styles.preferenceValue,
              { color: theme.primary },
            ]}
          >
            MXN
          </Text>
        </View>

        <View style={styles.preferenceRowLast}>
          <View>
            <Text
              style={[
                styles.preferenceTitle,
                { color: theme.text },
              ]}
            >
              Formato de fecha
            </Text>

            <Text
              style={[
                styles.preferenceDescription,
                { color: theme.mutedText },
              ]}
            >
              Forma en que se muestran las fechas
            </Text>
          </View>

          <Text
            style={[
              styles.preferenceValue,
              { color: theme.primary },
            ]}
          >
            DD/MM/AAAA
          </Text>
        </View>
      </View>

      {/* NOTIFICACIONES */}

      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text },
        ]}
      >
        Notificaciones
      </Text>

      <Text
        style={[
          styles.notificationSubtitle,
          { color: theme.mutedText },
        ]}
      >
        Personaliza tus recordatorios financieros.
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        {loadingNotifications ? (
          <Text style={{ color: theme.mutedText }}>
            Cargando preferencias...
          </Text>
        ) : (
          <>
            {/* RECORDATORIO DIARIO */}

            <View style={styles.notificationHeader}>
              <View style={styles.notificationInfo}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    { color: theme.text },
                  ]}
                >
                  Recordatorio de gastos
                </Text>

                <Text
                  style={[
                    styles.preferenceDescription,
                    { color: theme.mutedText },
                  ]}
                >
                  No olvides registrar tus gastos de hoy.
                </Text>
              </View>

              <Switch
                value={notificationSettings.dailyEnabled}
                onValueChange={value =>
                  updateNotification(
                    'dailyEnabled',
                    value
                  )
                }
                trackColor={{
                  false: theme.border,
                  true: theme.primary,
                }}
              />
            </View>

            <Text
              style={[
                styles.timeLabel,
                { color: theme.mutedText },
              ]}
            >
              Frecuencia: Todos los días
            </Text>

            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.preferenceTitle,
                  { color: theme.text },
                ]}
              >
                Hora
              </Text>

              <TextInput
                style={[
                  styles.timeInput,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.background,
                  },
                ]}
                value={dailyTime}
                onChangeText={setDailyTime}
                placeholder="18:00"
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>

            <View
              style={[
                styles.notificationDivider,
                { backgroundColor: theme.border },
              ]}
            />

            {/* RESUMEN SEMANAL */}

            <View style={styles.notificationHeader}>
              <View style={styles.notificationInfo}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    { color: theme.text },
                  ]}
                >
                  Resumen semanal
                </Text>

                <Text
                  style={[
                    styles.preferenceDescription,
                    { color: theme.mutedText },
                  ]}
                >
                  Revisa tus movimientos y cómo administraste tu dinero.
                </Text>
              </View>

              <Switch
                value={notificationSettings.weeklyEnabled}
                onValueChange={value =>
                  updateNotification(
                    'weeklyEnabled',
                    value
                  )
                }
                trackColor={{
                  false: theme.border,
                  true: theme.primary,
                }}
              />
            </View>

            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.preferenceTitle,
                  { color: theme.text },
                ]}
              >
                Día
              </Text>

              <Pressable
                onPress={() =>
                  changeWeekday('weeklyWeekday')
                }
              >
                <Text
                  style={[
                    styles.preferenceValue,
                    { color: theme.primary },
                  ]}
                >
                  {WEEKDAYS[
                    notificationSettings.weeklyWeekday - 1
                  ]} ›
                </Text>
              </Pressable>
            </View>

            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.preferenceTitle,
                  { color: theme.text },
                ]}
              >
                Hora
              </Text>

              <TextInput
                style={[
                  styles.timeInput,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.background,
                  },
                ]}
                value={weeklyTime}
                onChangeText={setWeeklyTime}
                placeholder="18:00"
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>

            <View
              style={[
                styles.notificationDivider,
                { backgroundColor: theme.border },
              ]}
            />

            {/* RECORDATORIO DE AHORRO */}

            <View style={styles.notificationHeader}>
              <View style={styles.notificationInfo}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    { color: theme.text },
                  ]}
                >
                  Recordatorio de ahorro
                </Text>

                <Text
                  style={[
                    styles.preferenceDescription,
                    { color: theme.mutedText },
                  ]}
                >
                  Recuerda avanzar hacia tus metas de ahorro.
                </Text>
              </View>

              <Switch
                value={notificationSettings.savingsEnabled}
                onValueChange={value =>
                  updateNotification(
                    'savingsEnabled',
                    value
                  )
                }
                trackColor={{
                  false: theme.border,
                  true: theme.primary,
                }}
              />
            </View>

            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.preferenceTitle,
                  { color: theme.text },
                ]}
              >
                Día
              </Text>

              <Pressable
                onPress={() =>
                  changeWeekday('savingsWeekday')
                }
              >
                <Text
                  style={[
                    styles.preferenceValue,
                    { color: theme.primary },
                  ]}
                >
                  {WEEKDAYS[
                    notificationSettings.savingsWeekday - 1
                  ]} ›
                </Text>
              </Pressable>
            </View>

            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.preferenceTitle,
                  { color: theme.text },
                ]}
              >
                Hora
              </Text>

              <TextInput
                style={[
                  styles.timeInput,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.background,
                  },
                ]}
                value={savingsTime}
                onChangeText={setSavingsTime}
                placeholder="18:00"
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>

            {/* GUARDAR */}

            <Pressable
              style={[
                styles.saveNotificationsButton,
                { backgroundColor: theme.primary },
                savingNotifications && { opacity: 0.6 },
              ]}
              onPress={handleSaveNotifications}
              disabled={savingNotifications}
            >
              <Text style={styles.saveNotificationsText}>
                {savingNotifications
                  ? 'Guardando...'
                  : 'Guardar notificaciones'}
              </Text>
            </Pressable>
          </>
        )}
      </View>

      {/* RESTABLECER */}

      <Pressable
        style={[
          styles.resetButton,
          {
            backgroundColor: theme.soft,
            borderColor: theme.primary,
          },
        ]}
        onPress={handleReset}
      >
        <Text
          style={[
            styles.resetButtonText,
            { color: theme.primary },
          ]}
        >
          Restablecer apariencia
        </Text>
      </Pressable>

      {/* ACERCA DE */}

      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text },
        ]}
      >
        Acerca de
      </Text>

      <View
        style={[
          styles.aboutCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.logo,
            { backgroundColor: theme.pastel },
          ]}
        >
          <Text
            style={[
              styles.logoText,
              { color: theme.primary },
            ]}
          >
            S
          </Text>
        </View>

        <Text
          style={[
            styles.appName,
            { color: theme.text },
          ]}
        >
          STASH
        </Text>

        <Text
          style={[
            styles.appDescription,
            { color: theme.mutedText },
          ]}
        >
          Aplicación móvil multiplataforma para la gestión de finanzas personales.
        </Text>

        <Text
          style={[
            styles.version,
            { color: theme.mutedText },
          ]}
        >
          Versión 1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}

// ESTILOS

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 70,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  back: {
    fontSize: 40,
  },

  title: {
    fontSize: 23,
    fontWeight: '600',
  },

  headerSpace: {
    width: 30,
  },

  subtitle: {
    textAlign: 'center',
    fontSize: 14,
    marginTop: 3,
    marginBottom: 28,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '600',
    marginTop: 27,
    marginBottom: 12,
  },

  card: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },

  description: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 18,
  },

  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  themeOption: {
    width: '47%',
    borderRadius: 15,
    borderWidth: 1.5,
    paddingVertical: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  colorCircle: {
    width: 31,
    height: 31,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },

  check: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },

  themeLabel: {
    fontSize: 14,
  },

  selectedLabel: {
    fontWeight: '600',
  },

  previewCard: {
    borderRadius: 18,
    padding: 18,
  },

  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  previewAvatar: {
    width: 49,
    height: 49,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  previewAvatarText: {
    fontSize: 18,
    fontWeight: '600',
  },

  previewTitle: {
    fontWeight: '700',
    fontSize: 17,
  },

  previewSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },

  previewButton: {
    borderRadius: 13,
    marginTop: 18,
    paddingVertical: 12,
    alignItems: 'center',
  },

  previewButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
  },

  preferenceRowLast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  preferenceTitle: {
    fontSize: 14,
    fontWeight: '600',
  },

  preferenceDescription: {
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },

  preferenceValue: {
    fontSize: 13,
    fontWeight: '600',
  },

  notificationSubtitle: {
    fontSize: 13,
    marginTop: -6,
    marginBottom: 12,
  },

  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  notificationInfo: {
    flex: 1,
    paddingRight: 10,
  },

  notificationDivider: {
    height: 1,
    marginVertical: 19,
  },

  timeLabel: {
    fontSize: 12,
    marginBottom: 12,
  },

  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },

  timeInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: 90,
    textAlign: 'center',
    fontSize: 14,
  },

  saveNotificationsButton: {
    borderRadius: 13,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 25,
  },

  saveNotificationsText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  resetButton: {
    borderWidth: 1,
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },

  resetButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },

  aboutCard: {
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    alignItems: 'center',
  },

  logo: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 27,
    fontWeight: '700',
  },

  appName: {
    fontSize: 19,
    fontWeight: '700',
    marginTop: 12,
  },

  appDescription: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
    maxWidth: 270,
  },

  version: {
    fontSize: 11,
    marginTop: 13,
  },
});
