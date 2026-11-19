import {
  useFocusEffect,
  useRouter,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  getUserById,
} from '../database/database';

import {
  clearSession,
  getSessionUserId,
} from '../services/session';

import {
  useTheme,
} from '../theme/ThemeContext';

type User = {
  id: number;
  nombre: string;
  correo: string;
  foto_perfil: string | null;
};

export default function MenuScreen() {
  const router = useRouter();

  const {
    theme,
  } = useTheme();

  const [user, setUser] =
    useState<User | null>(null);

  async function loadUser() {
    try {
      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      const result =
        (await getUserById(
          userId
        )) as User | null;

      setUser(result);
    } catch (error) {
      console.error(
        'Error al cargar usuario:',
        error
      );
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [])
  );

  async function handleLogout() {
    try {
      await clearSession();

      router.dismissAll();

      router.replace('/');
    } catch (error) {
      console.error(
        'Error al cerrar sesión:',
        error
      );
    }
  }

  function goTo(
    route:
      | '/dashboard'
      | '/accounts'
      | '/history'
      | '/budgets'
      | '/goals'
      | '/reports'
      | '/settings'
      | '/profile'
  ) {
    router.dismissTo(route);
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.menuPanel,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.menuContent
          }
        >
          {/* PERFIL */}

          <Pressable
            style={[
              styles.profileHeader,

              {
                backgroundColor:
                  theme.pastel,
              },
            ]}
            onPress={() =>
              goTo('/profile')
            }
          >
            <View
              style={[
                styles.avatar,

                {
                  backgroundColor:
                    theme.soft,

                  borderColor:
                    theme.primary,
                },
              ]}
            >
              {user?.foto_perfil ? (
                <Image
                  source={{
                    uri:
                      user.foto_perfil,
                  }}
                  style={
                    styles.avatarImage
                  }
                />
              ) : (
                <Text
                  style={[
                    styles.avatarText,

                    {
                      color:
                        theme.primary,
                    },
                  ]}
                >
                  {user?.nombre
                    ? user.nombre
                        .charAt(0)
                        .toUpperCase()
                    : 'Hi'}
                </Text>
              )}
            </View>

            <View
              style={
                styles.profileInfo
              }
            >
              <Text
                style={[
                  styles.userName,

                  {
                    color:
                      theme.text,
                  },
                ]}
              >
                {user?.nombre ??
                  'Usuario'}
              </Text>

              <Text
                style={[
                  styles.viewProfile,

                  {
                    color:
                      theme.text,
                  },
                ]}
              >
                ver perfil ›
              </Text>
            </View>
          </Pressable>

          <View
            style={[
              styles.topDivider,

              {
                backgroundColor:
                  theme.background,
              },
            ]}
          />

          {/* NAVEGACIÓN */}

          <MenuItem
            icon="⌂"
            label="Resumen"
            active
            theme={theme}
            onPress={() =>
              goTo('/dashboard')
            }
          />

          <MenuItem
            icon="▣"
            label="Cuentas"
            theme={theme}
            onPress={() =>
              goTo('/accounts')
            }
          />

          <MenuItem
            icon="▤"
            label="Gastos"
            theme={theme}
            onPress={() =>
              goTo('/history')
            }
          />

          <MenuItem
            icon="$"
            label="Presupuestos"
            theme={theme}
            onPress={() =>
              goTo('/budgets')
            }
          />

          <MenuItem
            icon="⚑"
            label="Metas"
            theme={theme}
            onPress={() =>
              goTo('/goals')
            }
          />

          <MenuItem
            icon="▥"
            label="Reportes"
            theme={theme}
            onPress={() =>
              goTo('/reports')
            }
          />

          <View
            style={[
              styles.divider,

              {
                backgroundColor:
                  theme.border,
              },
            ]}
          />

          <MenuItem
            icon="⚙"
            label="Ajustes"
            theme={theme}
            onPress={() =>
              goTo('/settings')
            }
          />

          <MenuItem
            icon="↪"
            label="Cerrar sesión"
            theme={theme}
            onPress={
              handleLogout
            }
          />
        </ScrollView>
      </View>

      <Pressable
        style={styles.overlay}
        onPress={() =>
          router.dismiss()
        }
      />
    </View>
  );
}

/* =========================================================
   ITEM DEL MENÚ
   ========================================================= */

function MenuItem({
  icon,
  label,
  active = false,
  onPress,
  theme,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onPress: () => void;

  theme: {
    primary: string;
    pastel: string;
    soft: string;
    text: string;
    mutedText: string;
  };
}) {
  return (
    <Pressable
      style={[
        styles.menuItem,

        active && {
          backgroundColor:
            theme.pastel,
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.menuIcon,

          {
            color: active
              ? theme.primary
              : theme.text,
          },
        ]}
      >
        {icon}
      </Text>

      <Text
        style={[
          styles.menuLabel,

          {
            color: active
              ? theme.primary
              : theme.text,
          },

          active &&
            styles.activeMenuLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* =========================================================
   ESTILOS
   ========================================================= */

const styles =
  StyleSheet.create({
    container: {
      flex: 1,

      flexDirection: 'row',

      backgroundColor:
        'rgba(0, 0, 0, 0.18)',
    },

    menuPanel: {
      width: '78%',
      maxWidth: 330,
      height: '100%',

      shadowColor: '#000000',

      shadowOffset: {
        width: 4,
        height: 0,
      },

      shadowOpacity: 0.15,

      shadowRadius: 10,

      elevation: 10,
    },

    overlay: {
      flex: 1,

      backgroundColor:
        'transparent',
    },

    menuContent: {
      flexGrow: 1,

      paddingBottom: 35,
    },

    profileHeader: {
      paddingTop: 65,

      paddingBottom: 28,

      paddingHorizontal: 24,

      flexDirection: 'row',

      alignItems: 'center',
    },

    avatar: {
      width: 66,

      height: 66,

      borderRadius: 33,

      borderWidth: 1.5,

      justifyContent:
        'center',

      alignItems:
        'center',

      marginRight: 16,

      overflow: 'hidden',
    },

    avatarImage: {
      width: 66,

      height: 66,

      borderRadius: 33,
    },

    avatarText: {
      fontSize: 21,

      fontWeight: '600',
    },

    profileInfo: {
      flex: 1,
    },

    userName: {
      fontSize: 19,

      fontWeight: '500',
    },

    viewProfile: {
      fontSize: 14,

      marginTop: 5,
    },

    topDivider: {
      height: 8,

      marginBottom: 8,
    },

    menuItem: {
      height: 58,

      flexDirection: 'row',

      alignItems: 'center',

      paddingHorizontal: 24,
    },

    menuIcon: {
      width: 44,

      fontSize: 23,
    },

    menuLabel: {
      fontSize: 17,
    },

    activeMenuLabel: {
      fontWeight: '600',
    },

    divider: {
      height: 1,

      marginHorizontal: 22,

      marginVertical: 15,
    },
  });