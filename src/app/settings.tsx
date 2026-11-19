import {
  router,
} from 'expo-router';

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ThemeName,
  themes,
} from '../theme/theme';

import {
  useTheme,
} from '../theme/ThemeContext';

const THEME_OPTIONS:
  ThemeName[] = [
    'pink',
    'blue',
    'green',
    'purple',
    'yellow',
  ];

export default function SettingsScreen() {
  const {
    theme,
    themeName,
    changeTheme,
    resetTheme,
  } = useTheme();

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
          backgroundColor:
            theme.background,
        },
      ]}
      contentContainerStyle={
        styles.content
      }
      showsVerticalScrollIndicator={
        false
      }
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable
          onPress={() =>
            router.back()
          }
        >
          <Text
            style={[
              styles.back,
              {
                color:
                  theme.text,
              },
            ]}
          >
            ‹
          </Text>
        </Pressable>

        <Text
          style={[
            styles.title,
            {
              color:
                theme.text,
            },
          ]}
        >
          Ajustes
        </Text>

        <View
          style={
            styles.headerSpace
          }
        />
      </View>

      <Text
        style={[
          styles.subtitle,
          {
            color:
              theme.mutedText,
          },
        ]}
      >
        Personaliza STASH a tu
        gusto
      </Text>

      {/* APARIENCIA */}

      <Text
        style={[
          styles.sectionTitle,
          {
            color:
              theme.text,
          },
        ]}
      >
        Apariencia
      </Text>

      <View
        style={[
          styles.card,

          {
            backgroundColor:
              theme.card,

            borderColor:
              theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.cardTitle,

            {
              color:
                theme.text,
            },
          ]}
        >
          Color de la interfaz
        </Text>

        <Text
          style={[
            styles.description,

            {
              color:
                theme.mutedText,
            },
          ]}
        >
          Elige el color principal
          que quieres utilizar en
          STASH.
        </Text>

        <View
          style={
            styles.themeGrid
          }
        >
          {THEME_OPTIONS.map(
            (option) => {
              const optionTheme =
                themes[option];

              const selected =
                themeName ===
                option;

              return (
                <Pressable
                  key={option}
                  style={[
                    styles.themeOption,

                    {
                      borderColor:
                        selected
                          ? optionTheme.primary
                          : theme.border,

                      backgroundColor:
                        selected
                          ? optionTheme.soft
                          : '#FFFFFF',
                    },
                  ]}
                  onPress={() =>
                    changeTheme(
                      option
                    )
                  }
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
                      <Text
                        style={
                          styles.check
                        }
                      >
                        ✓
                      </Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.themeLabel,

                      {
                        color:
                          selected
                            ? optionTheme.primary
                            : theme.text,
                      },

                      selected &&
                        styles.selectedLabel,
                    ]}
                  >
                    {
                      optionTheme.label
                    }
                  </Text>
                </Pressable>
              );
            }
          )}
        </View>
      </View>

      {/* PREVISUALIZACIÓN */}

      <Text
        style={[
          styles.sectionTitle,

          {
            color:
              theme.text,
          },
        ]}
      >
        Vista previa
      </Text>

      <View
        style={[
          styles.previewCard,

          {
            backgroundColor:
              theme.pastel,
          },
        ]}
      >
        <View
          style={
            styles.previewHeader
          }
        >
          <View
            style={[
              styles.previewAvatar,

              {
                backgroundColor:
                  theme.soft,

                borderColor:
                  theme.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.previewAvatarText,

                {
                  color:
                    theme.primary,
                },
              ]}
            >
              S
            </Text>
          </View>

          <View>
            <Text
              style={[
                styles.previewTitle,

                {
                  color:
                    theme.text,
                },
              ]}
            >
              STASH
            </Text>

            <Text
              style={[
                styles.previewSubtitle,

                {
                  color:
                    theme.mutedText,
                },
              ]}
            >
              Tu dinero, organizado
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.previewButton,

            {
              backgroundColor:
                theme.primary,
            },
          ]}
        >
          <Text
            style={
              styles.previewButtonText
            }
          >
            Botón principal
          </Text>
        </View>
      </View>

      {/* PREFERENCIAS */}

      <Text
        style={[
          styles.sectionTitle,

          {
            color:
              theme.text,
          },
        ]}
      >
        Preferencias
      </Text>

      <View
        style={[
          styles.card,

          {
            backgroundColor:
              theme.card,

            borderColor:
              theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.preferenceRow,

            {
              borderBottomColor:
                theme.border,
            },
          ]}
        >
          <View>
            <Text
              style={[
                styles.preferenceTitle,

                {
                  color:
                    theme.text,
                },
              ]}
            >
              Moneda
            </Text>

            <Text
              style={[
                styles.preferenceDescription,

                {
                  color:
                    theme.mutedText,
                },
              ]}
            >
              Moneda utilizada en
              tus registros
            </Text>
          </View>

          <Text
            style={[
              styles.preferenceValue,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            MXN
          </Text>
        </View>

        <View
          style={
            styles.preferenceRowLast
          }
        >
          <View>
            <Text
              style={[
                styles.preferenceTitle,

                {
                  color:
                    theme.text,
                },
              ]}
            >
              Formato de fecha
            </Text>

            <Text
              style={[
                styles.preferenceDescription,

                {
                  color:
                    theme.mutedText,
                },
              ]}
            >
              Forma en que se
              muestran las fechas
            </Text>
          </View>

          <Text
            style={[
              styles.preferenceValue,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            DD/MM/AAAA
          </Text>
        </View>
      </View>

      {/* RESTABLECER */}

      <Pressable
        style={[
          styles.resetButton,

          {
            backgroundColor:
              theme.soft,

            borderColor:
              theme.primary,
          },
        ]}
        onPress={handleReset}
      >
        <Text
          style={[
            styles.resetButtonText,

            {
              color:
                theme.primary,
            },
          ]}
        >
          Restablecer apariencia
        </Text>
      </Pressable>

      {/* ACERCA DE */}

      <Text
        style={[
          styles.sectionTitle,

          {
            color:
              theme.text,
          },
        ]}
      >
        Acerca de
      </Text>

      <View
        style={[
          styles.aboutCard,

          {
            backgroundColor:
              theme.card,

            borderColor:
              theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.logo,

            {
              backgroundColor:
                theme.pastel,
            },
          ]}
        >
          <Text
            style={[
              styles.logoText,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            S
          </Text>
        </View>

        <Text
          style={[
            styles.appName,

            {
              color:
                theme.text,
            },
          ]}
        >
          STASH
        </Text>

        <Text
          style={[
            styles.appDescription,

            {
              color:
                theme.mutedText,
            },
          ]}
        >
          Aplicación móvil
          multiplataforma para la
          gestión de finanzas
          personales.
        </Text>

        <Text
          style={[
            styles.version,

            {
              color:
                theme.mutedText,
            },
          ]}
        >
          Versión 1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}

const styles =
  StyleSheet.create({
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
      justifyContent:
        'space-between',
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
      justifyContent:
        'space-between',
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
      justifyContent:
        'center',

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
      justifyContent:
        'center',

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
      justifyContent:
        'space-between',
      alignItems: 'center',

      paddingBottom: 16,
      marginBottom: 16,

      borderBottomWidth: 1,
    },

    preferenceRowLast: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    preferenceTitle: {
      fontSize: 14,
      fontWeight: '600',
    },

    preferenceDescription: {
      fontSize: 11,
      marginTop: 3,
    },

    preferenceValue: {
      fontSize: 13,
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
      justifyContent:
        'center',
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