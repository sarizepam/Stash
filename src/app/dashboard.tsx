import {
  router,
  useFocusEffect,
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
  getAccounts,
  getExpenseCount,
  getSavingsProgress,
  getTotalBalance,
  getUserById,
} from '../database/database';

import {
  getSessionUserId,
  clearSession,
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

type Account = {
  id: number;
  usuario_id: number;
  nombre: string;
  tipo: string;
  saldo_inicial: number;
  saldo_actual: number;
  color: string | null;
};

type SavingsProgress = {
  acumulado: number;
  objetivo: number;
  porcentaje: number;
};

export default function DashboardScreen() {
  const {
    theme,
  } = useTheme();

  const [user, setUser] =
    useState<User | null>(null);

  const [accounts, setAccounts] =
    useState<Account[]>([]);

  const [
    totalBalance,
    setTotalBalance,
  ] = useState(0);

  const [
    expenseCount,
    setExpenseCount,
  ] = useState(0);

  const [savings, setSavings] =
    useState<SavingsProgress>({
      acumulado: 0,
      objetivo: 0,
      porcentaje: 0,
    });

  const [loading, setLoading] =
    useState(true);

  
async function loadDashboard() {
  try {
    setLoading(true);

    const userId =
      await getSessionUserId();

    if (!userId) {
      setUser(null);
      setAccounts([]);
      setTotalBalance(0);
      setExpenseCount(0);

      setSavings({
        acumulado: 0,
        objetivo: 0,
        porcentaje: 0,
      });

      router.replace('/');
      return;
    }

    const userData =
      await getUserById(userId) as User | null;

    if (!userData) {
      await clearSession();

      setUser(null);
      setAccounts([]);
      setTotalBalance(0);
      setExpenseCount(0);

      setSavings({
        acumulado: 0,
        objetivo: 0,
        porcentaje: 0,
      });

      router.replace('/');
      return;
    }

    const [
      accountsData,
      balance,
      expenses,
      savingsData,
    ] = await Promise.all([
      getAccounts(userId),
      getTotalBalance(userId),
      getExpenseCount(userId),
      getSavingsProgress(userId),
    ]);

    setUser(userData);

    setAccounts(
      accountsData as Account[]
    );

    setTotalBalance(balance);

    setExpenseCount(expenses);

    setSavings(
      savingsData as SavingsProgress
    );

  } catch (error) {
    console.error(
      'Error al cargar Dashboard:',
      error
    );
  } finally {
    setLoading(false);
  }
}


  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  const savingsPercentage =
    Math.min(
      Math.max(
        savings.porcentaje,
        0
      ),
      100
    );

  return (
    <ScrollView
      style={[
        styles.container,

        {
          backgroundColor:
            theme.card,
        },
      ]}
      contentContainerStyle={
        styles.content
      }
    >
      {/* HEADER */}

      <View style={styles.header}>
        <View
          style={
            styles.userSection
          }
        >
          <Pressable
            style={[
              styles.avatar,

              {
                backgroundColor:
                  theme.pastel,

                borderColor:
                  theme.primary,
              },
            ]}
            onPress={() =>
              router.push('/menu')
            }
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
          </Pressable>

          <Text
            style={[
              styles.greeting,

              {
                color:
                  theme.text,
              },
            ]}
          >
            {loading
              ? 'Cargando...'
              : `Hey ${
                  user?.nombre ?? ''
                }!`}
          </Text>
        </View>

        <Text
          style={[
            styles.notification,

            {
              color:
                theme.primary,
            },
          ]}
        >
          ♡
        </Text>
      </View>

      {/* RESUMEN */}

      <Text
        style={[
          styles.sectionLabel,

          {
            color:
              theme.text,
          },
        ]}
      >
        Resumen
      </Text>

      {/* DISPONIBLE */}

      <View
        style={[
          styles.availableCard,

          {
            backgroundColor:
              theme.soft,
          },
        ]}
      >
        <Text
          style={[
            styles.cardLabel,

            {
              color:
                theme.text,
            },
          ]}
        >
          Disponible
        </Text>

        <Text
          style={[
            styles.cardValue,

            {
              color:
                theme.text,
            },
          ]}
        >
          $
          {totalBalance.toLocaleString(
            'en-US',
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}
        </Text>

        <Text
          style={[
            styles.cardSubtext,

            {
              color:
                theme.mutedText,
            },
          ]}
        >
          Saldo total de tus cuentas
        </Text>
      </View>

      {/* AHORRO */}

      <Pressable
        style={[
          styles.savingsCard,

          {
            backgroundColor:
              theme.pastel,
          },
        ]}
        onPress={() =>
          router.push('/goals')
        }
      >
        <View
          style={styles.cardHeader}
        >
          <Text
            style={[
              styles.cardLabel,

              {
                color:
                  theme.text,
              },
            ]}
          >
            Ahorro
          </Text>

          <Text
            style={[
              styles.cardArrow,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            ›
          </Text>
        </View>

        <Text
          style={[
            styles.cardValue,

            {
              color:
                theme.text,
            },
          ]}
        >
          {Math.round(
            savingsPercentage
          )}
          % / 100%
        </Text>

        {savings.objetivo > 0 ? (
          <>
            <Text
              style={[
                styles.cardSubtext,

                {
                  color:
                    theme.mutedText,
                },
              ]}
            >
              $
              {savings.acumulado.toLocaleString(
                'en-US',
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
              {' de $'}
              {savings.objetivo.toLocaleString(
                'en-US',
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
            </Text>

            <View
              style={[
                styles.progressBackground,

                {
                  backgroundColor:
                    theme.soft,
                },
              ]}
            >
              <View
                style={[
                  styles.progressBar,

                  {
                    width:
                      `${savingsPercentage}%`,

                    backgroundColor:
                      theme.primary,
                  },
                ]}
              />
            </View>
          </>
        ) : (
          <Text
            style={[
              styles.cardSubtext,

              {
                color:
                  theme.mutedText,
              },
            ]}
          >
            Aún no tienes metas de
            ahorro
          </Text>
        )}
      </Pressable>

      {/* GASTOS */}

      <Pressable
        style={[
          styles.recentCard,

          {
            backgroundColor:
              theme.soft,
          },
        ]}
        onPress={() =>
          router.push('/history')
        }
      >
        <View
          style={styles.cardHeader}
        >
          <Text
            style={[
              styles.cardLabel,

              {
                color:
                  theme.text,
              },
            ]}
          >
            Gastos
          </Text>

          <Text
            style={[
              styles.cardArrow,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            ›
          </Text>
        </View>

        <Text
          style={[
            styles.cardValue,

            {
              color:
                theme.text,
            },
          ]}
        >
          {expenseCount}{' '}
          {expenseCount === 1
            ? 'gasto'
            : 'gastos'}
        </Text>

        <Text
          style={[
            styles.cardSubtext,

            {
              color:
                theme.mutedText,
            },
          ]}
        >
          Ver historial de movimientos
        </Text>
      </Pressable>

      {/* CUENTAS */}

      <View
        style={
          styles.accountsHeader
        }
      >
        <Text
          style={[
            styles.accountsTitle,

            {
              color:
                theme.text,
            },
          ]}
        >
          Cuentas
        </Text>

        <Pressable
          onPress={() =>
            router.push('/accounts')
          }
        >
          <Text
            style={[
              styles.viewMore,

              {
                color:
                  theme.primary,
              },
            ]}
          >
            Ver todas
          </Text>
        </Pressable>
      </View>

      {accounts.length === 0 ? (
        <View
          style={
            styles.emptyAccounts
          }
        >
          <Text
            style={[
              styles.emptyAccountsText,

              {
                color:
                  theme.mutedText,
              },
            ]}
          >
            Aún no tienes cuentas
            registradas.
          </Text>

          <Pressable
            onPress={() =>
              router.push(
                '/new-account'
              )
            }
          >
            <Text
              style={[
                styles.createAccountText,

                {
                  color:
                    theme.primary,
                },
              ]}
            >
              Agregar cuenta
            </Text>
          </Pressable>
        </View>
      ) : (
        accounts
          .slice(0, 4)
          .map((account) => (
            <Account
              key={account.id}
              account={account}
              theme={theme}
            />
          ))
      )}

      {/* BOTÓN NUEVO GASTO */}

      <Pressable
        style={[
          styles.addButton,

          {
            backgroundColor:
              theme.primary,
          },
        ]}
        onPress={() =>
          router.push(
            '/transaction'
          )
        }
      >
        <Text
          style={
            styles.addButtonText
          }
        >
          +
        </Text>
      </Pressable>
    </ScrollView>
  );
}

/* =========================================================
   CUENTA
   ========================================================= */

function Account({
  account,
  theme,
}: {
  account: Account;

  theme: {
    text: string;
    border: string;
    primary: string;
  };
}) {
  return (
    <Pressable
      style={[
        styles.accountRow,

        {
          borderBottomColor:
            theme.border,
        },
      ]}
      onPress={() =>
        router.push({
          pathname:
            '/account-detail',

          params: {
            id: String(
              account.id
            ),
          },
        })
      }
    >
      <View
        style={[
          styles.accountColor,

          {
            backgroundColor:
              account.color ||
              '#D9D9D9',
          },
        ]}
      />

      <Text
        style={[
          styles.accountName,

          {
            color:
              theme.text,
          },
        ]}
      >
        {account.nombre}
        {' - '}
        {account.tipo}
      </Text>

      <Text
        style={[
          styles.arrow,

          {
            color:
              theme.primary,
          },
        ]}
      >
        ›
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
    },

    content: {
      paddingHorizontal: 22,
      paddingTop: 65,
      paddingBottom: 50,
    },

    header: {
      flexDirection: 'row',

      justifyContent:
        'space-between',

      alignItems: 'center',

      marginBottom: 28,
    },

    userSection: {
      flexDirection: 'row',

      alignItems: 'center',
    },

    avatar: {
      width: 45,
      height: 45,

      borderRadius: 23,

      borderWidth: 1,

      justifyContent:
        'center',

      alignItems: 'center',

      marginRight: 12,

      overflow: 'hidden',
    },

    avatarImage: {
      width: 45,
      height: 45,

      borderRadius: 23,
    },

    avatarText: {
      fontSize: 16,

      fontWeight: '600',
    },

    greeting: {
      fontSize: 24,

      fontWeight: '600',
    },

    notification: {
      fontSize: 25,
    },

    sectionLabel: {
      fontSize: 18,

      marginBottom: 12,
    },

    availableCard: {
      borderRadius: 15,

      padding: 18,

      marginBottom: 12,
    },

    savingsCard: {
      borderRadius: 15,

      padding: 18,

      marginBottom: 12,
    },

    recentCard: {
      borderRadius: 15,

      padding: 18,

      marginBottom: 30,
    },

    cardHeader: {
      flexDirection: 'row',

      justifyContent:
        'space-between',

      alignItems: 'center',
    },

    cardLabel: {
      fontSize: 14,
    },

    cardArrow: {
      fontSize: 23,
    },

    cardValue: {
      fontSize: 24,

      fontWeight: '600',

      marginTop: 5,
    },

    cardSubtext: {
      fontSize: 12,

      marginTop: 6,
    },

    progressBackground: {
      width: '100%',

      height: 7,

      borderRadius: 10,

      marginTop: 12,

      overflow: 'hidden',
    },

    progressBar: {
      height: '100%',

      borderRadius: 10,
    },

    accountsHeader: {
      flexDirection: 'row',

      justifyContent:
        'space-between',

      marginBottom: 8,
    },

    accountsTitle: {
      fontSize: 20,

      fontWeight: '600',
    },

    viewMore: {
      fontWeight: '500',
    },

    emptyAccounts: {
      paddingVertical: 30,

      alignItems: 'center',
    },

    emptyAccountsText: {
      fontSize: 15,

      marginBottom: 10,
    },

    createAccountText: {
      fontWeight: '600',
    },

    accountRow: {
      flexDirection: 'row',

      alignItems: 'center',

      paddingVertical: 16,

      borderBottomWidth: 1,
    },

    accountColor: {
      width: 19,

      height: 19,

      borderRadius: 10,

      marginRight: 12,
    },

    accountName: {
      flex: 1,

      fontSize: 16,
    },

    arrow: {
      fontSize: 27,
    },

    addButton: {
      width: 58,

      height: 58,

      borderRadius: 29,

      alignSelf: 'center',

      alignItems: 'center',

      justifyContent:
        'center',

      marginTop: 35,
    },

    addButtonText: {
      color: '#FFFFFF',

      fontSize: 36,

      fontWeight: '300',
    },
  });