import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  getBudgets,
  getBudgetSummary,
} from '../database/database';

import {
  getSessionUserId,
} from '../services/session';

type Budget = {
  id: number;
  categoria_id: number;
  categoria: string;
  categoria_color: string | null;
  monto_limite: number;
  periodo: string;
  gastado: number;
  disponible: number;
  porcentaje: number;
};

type BudgetSummary = {
  totalLimite: number;
  totalGastado: number;
  disponible: number;
  porcentaje: number;
  totalPresupuestos: number;
  excedidos: number;
};

const EMPTY_SUMMARY: BudgetSummary = {
  totalLimite: 0,
  totalGastado: 0,
  disponible: 0,
  porcentaje: 0,
  totalPresupuestos: 0,
  excedidos: 0,
};

export default function BudgetsScreen() {
  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const [budgets, setBudgets] =
    useState<Budget[]>([]);

  const [summary, setSummary] =
    useState<BudgetSummary>(
      EMPTY_SUMMARY
    );

  const [loading, setLoading] =
    useState(true);

  const period =
    getPeriod(selectedDate);

  async function loadBudgets() {
    try {
      setLoading(true);

      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      const [
        budgetsData,
        summaryData,
      ] = await Promise.all([
        getBudgets(
          userId,
          period
        ),

        getBudgetSummary(
          userId,
          period
        ),
      ]);

      setBudgets(
        budgetsData as Budget[]
      );

      setSummary(
        summaryData as BudgetSummary
      );
    } catch (error) {
      console.error(
        'Error al cargar presupuestos:',
        error
      );
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadBudgets();
    }, [period])
  );

  function previousMonth() {
    setSelectedDate(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() - 1,
        1
      )
    );
  }

  function nextMonth() {
    setSelectedDate(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        1
      )
    );
  }

  const totalPercentage =
    Math.min(
      Math.max(
        summary.porcentaje,
        0
      ),
      100
    );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.content
      }
      showsVerticalScrollIndicator={
        false
      }
    >
      <View style={styles.header}>
        <Pressable
          onPress={() =>
            router.back()
          }
        >
          <Text style={styles.back}>
            ‹
          </Text>
        </Pressable>

        <Text style={styles.title}>
          Presupuestos
        </Text>

        <Pressable
          style={styles.addHeader}
          onPress={() =>
            router.push({
              pathname:
                '/new-budget',
              params: {
                period,
              },
            })
          }
        >
          <Text
            style={
              styles.addHeaderText
            }
          >
            +
          </Text>
        </Pressable>
      </View>

      <Text
        style={styles.subtitle}
      >
        Define límites mensuales
        para controlar tus gastos
      </Text>

      {/* MES */}

      <View
        style={styles.monthSelector}
      >
        <Pressable
          style={styles.monthArrow}
          onPress={previousMonth}
        >
          <Text
            style={
              styles.monthArrowText
            }
          >
            ‹
          </Text>
        </Pressable>

        <Text
          style={styles.monthText}
        >
          {formatMonthTitle(
            selectedDate
          )}
        </Text>

        <Pressable
          style={styles.monthArrow}
          onPress={nextMonth}
        >
          <Text
            style={
              styles.monthArrowText
            }
          >
            ›
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View
          style={
            styles.loadingContainer
          }
        >
          <Text
            style={styles.loadingText}
          >
            Cargando presupuestos...
          </Text>
        </View>
      ) : (
        <>
          {/* RESUMEN */}

          <View style={styles.grid}>
            <SummaryCard
              title="Presupuesto"
              value={formatMoney(
                summary.totalLimite
              )}
              backgroundColor="#E8DDF6"
            />

            <SummaryCard
              title="Gastado"
              value={formatMoney(
                summary.totalGastado
              )}
              backgroundColor="#F8DCE6"
            />

            <SummaryCard
              title="Disponible"
              value={formatMoney(
                summary.disponible
              )}
              backgroundColor="#DDF3DF"
            />

            <SummaryCard
              title="Excedidos"
              value={String(
                summary.excedidos
              )}
              backgroundColor="#F8EDC9"
            />
          </View>

          <View
            style={
              styles.generalProgressCard
            }
          >
            <View
              style={
                styles.progressHeader
              }
            >
              <Text
                style={
                  styles.progressTitle
                }
              >
                Uso del presupuesto
              </Text>

              <Text
                style={[
                  styles.progressPercent,

                  summary.porcentaje >
                    100 &&
                    styles.dangerText,
                ]}
              >
                {summary.porcentaje.toFixed(
                  1
                )}
                %
              </Text>
            </View>

            <View
              style={
                styles.progressBackground
              }
            >
              <View
                style={[
                  styles.progressBar,

                  {
                    width:
                      `${totalPercentage}%`,
                  },

                  summary.porcentaje >=
                    80 &&
                    styles.warningProgress,

                  summary.porcentaje >
                    100 &&
                    styles.dangerProgress,
                ]}
              />
            </View>

            <Text
              style={
                styles.progressDescription
              }
            >
              {getGeneralStatus(
                summary.porcentaje
              )}
            </Text>
          </View>

          {/* LISTA */}

          <View
            style={
              styles.sectionHeader
            }
          >
            <Text
              style={
                styles.sectionTitle
              }
            >
              Por categoría
            </Text>

            <Text
              style={
                styles.budgetCount
              }
            >
              {
                summary.totalPresupuestos
              }{' '}
              presupuestos
            </Text>
          </View>

          {budgets.length === 0 ? (
            <View
              style={styles.emptyCard}
            >
              <Text
                style={
                  styles.emptyTitle
                }
              >
                Sin presupuestos
              </Text>

              <Text
                style={
                  styles.emptyText
                }
              >
                Todavía no has definido
                límites para este mes.
              </Text>

              <Pressable
                style={
                  styles.createButton
                }
                onPress={() =>
                  router.push({
                    pathname:
                      '/new-budget',

                    params: {
                      period,
                    },
                  })
                }
              >
                <Text
                  style={
                    styles.createButtonText
                  }
                >
                  Crear presupuesto
                </Text>
              </Pressable>
            </View>
          ) : (
            budgets.map(
              (budget) => (
                <BudgetCard
                  key={budget.id}
                  budget={budget}
                />
              )
            )
          )}

          {budgets.length > 0 && (
            <Pressable
              style={
                styles.addButton
              }
              onPress={() =>
                router.push({
                  pathname:
                    '/new-budget',

                  params: {
                    period,
                  },
                })
              }
            >
              <Text
                style={
                  styles.addButtonText
                }
              >
                + Nuevo presupuesto
              </Text>
            </Pressable>
          )}
        </>
      )}
    </ScrollView>
  );
}

/* =========================================================
   COMPONENTES
   ========================================================= */

function BudgetCard({
  budget,
}: {
  budget: Budget;
}) {
  const percentage =
    Number(
      budget.porcentaje
    );

  const visiblePercentage =
    Math.min(
      Math.max(
        percentage,
        0
      ),
      100
    );

  const exceeded =
    percentage > 100;

  const warning =
    percentage >= 80 &&
    !exceeded;

  return (
    <Pressable
      style={styles.budgetCard}
      onPress={() =>
        router.push({
          pathname:
            '/budget-detail',

          params: {
            id: String(
              budget.id
            ),
          },
        })
      }
    >
      <View
        style={styles.budgetTop}
      >
        <View
          style={
            styles.categoryContainer
          }
        >
          <View
            style={[
              styles.categoryDot,

              {
                backgroundColor:
                  budget.categoria_color ||
                  '#CCCCCC',
              },
            ]}
          />

          <View>
            <Text
              style={
                styles.categoryName
              }
            >
              {budget.categoria}
            </Text>

            <Text
              style={
                styles.limitText
              }
            >
              Límite{' '}
              {formatMoney(
                budget.monto_limite
              )}
            </Text>
          </View>
        </View>

        <Text
          style={styles.arrow}
        >
          ›
        </Text>
      </View>

      <View
        style={
          styles.amountRow
        }
      >
        <Text
          style={
            styles.spentText
          }
        >
          Gastado:{' '}
          {formatMoney(
            budget.gastado
          )}
        </Text>

        <Text
          style={[
            styles.availableText,

            exceeded &&
              styles.dangerText,
          ]}
        >
          {exceeded
            ? `Excedido ${formatMoney(
                Math.abs(
                  budget.disponible
                )
              )}`
            : `Disponible ${formatMoney(
                budget.disponible
              )}`}
        </Text>
      </View>

      <View
        style={
          styles.budgetProgressBackground
        }
      >
        <View
          style={[
            styles.budgetProgress,

            {
              width:
                `${visiblePercentage}%`,
            },

            warning &&
              styles.warningProgress,

            exceeded &&
              styles.dangerProgress,
          ]}
        />
      </View>

      <View
        style={
          styles.statusRow
        }
      >
        <Text
          style={[
            styles.statusText,

            warning &&
              styles.warningText,

            exceeded &&
              styles.dangerText,
          ]}
        >
          {getBudgetStatus(
            percentage
          )}
        </Text>

        <Text
          style={[
            styles.percentage,

            warning &&
              styles.warningText,

            exceeded &&
              styles.dangerText,
          ]}
        >
          {percentage.toFixed(
            1
          )}
          %
        </Text>
      </View>
    </Pressable>
  );
}

function SummaryCard({
  title,
  value,
  backgroundColor,
}: {
  title: string;
  value: string;
  backgroundColor: string;
}) {
  return (
    <View
      style={[
        styles.summaryCard,
        {
          backgroundColor,
        },
      ]}
    >
      <Text
        style={
          styles.summaryLabel
        }
      >
        {title}
      </Text>

      <Text
        style={
          styles.summaryValue
        }
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
}

/* =========================================================
   UTILIDADES
   ========================================================= */

function getPeriod(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0');

  return `${year}-${month}`;
}

function formatMonthTitle(
  date: Date
) {
  return date.toLocaleDateString(
    'es-MX',
    {
      month: 'long',
      year: 'numeric',
    }
  );
}

function formatMoney(
  value: number
) {
  return `$${Number(
    value || 0
  ).toLocaleString(
    'es-MX',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

function getBudgetStatus(
  percentage: number
) {
  if (percentage > 100) {
    return 'Presupuesto excedido';
  }

  if (percentage >= 80) {
    return 'Cerca del límite';
  }

  return 'Dentro del presupuesto';
}

function getGeneralStatus(
  percentage: number
) {
  if (percentage > 100) {
    return 'Has superado el presupuesto total de este mes.';
  }

  if (percentage >= 80) {
    return 'Estás cerca de alcanzar el límite total del mes.';
  }

  if (percentage === 0) {
    return 'Aún no has utilizado tus presupuestos.';
  }

  return 'Tus gastos se mantienen dentro del presupuesto.';
}

/* =========================================================
   ESTILOS
   ========================================================= */

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        '#F9F9F9',
    },

    content: {
      paddingHorizontal: 22,
      paddingTop: 58,
      paddingBottom: 60,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
    },

    back: {
      fontSize: 40,
      color: '#222222',
    },

    title: {
      fontSize: 23,
      fontWeight: '600',
    },

    addHeader: {
      width: 35,
      height: 35,
      borderRadius: 18,
      backgroundColor:
        '#E96A9D',
      alignItems: 'center',
      justifyContent:
        'center',
    },

    addHeaderText: {
      color: '#FFFFFF',
      fontSize: 25,
      fontWeight: '300',
    },

    subtitle: {
      color: '#777777',
      textAlign: 'center',
      marginTop: 5,
      marginBottom: 28,
    },

    monthSelector: {
      backgroundColor:
        '#FFFFFF',

      borderRadius: 17,

      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',

      paddingVertical: 11,
      paddingHorizontal: 12,

      borderWidth: 1,
      borderColor: '#EEEEEE',

      marginBottom: 22,
    },

    monthArrow: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent:
        'center',
    },

    monthArrowText: {
      fontSize: 30,
    },

    monthText: {
      fontSize: 16,
      fontWeight: '600',
      textTransform:
        'capitalize',
    },

    loadingContainer: {
      paddingVertical: 70,
      alignItems: 'center',
    },

    loadingText: {
      color: '#777777',
    },

    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent:
        'space-between',
    },

    summaryCard: {
      width: '48%',
      minHeight: 100,
      borderRadius: 17,
      padding: 16,
      marginBottom: 12,
      justifyContent:
        'space-between',
    },

    summaryLabel: {
      color: '#555555',
      fontSize: 13,
    },

    summaryValue: {
      fontSize: 20,
      fontWeight: '700',
      marginTop: 10,
    },

    generalProgressCard: {
      backgroundColor:
        '#FFFFFF',

      borderRadius: 17,
      padding: 18,

      borderWidth: 1,
      borderColor: '#EEEEEE',

      marginTop: 5,
    },

    progressHeader: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
    },

    progressTitle: {
      fontWeight: '600',
      fontSize: 15,
    },

    progressPercent: {
      color: '#E96A9D',
      fontWeight: '700',
    },

    progressBackground: {
      height: 9,
      backgroundColor:
        '#F1E4EA',
      borderRadius: 10,
      marginTop: 15,
      overflow: 'hidden',
    },

    progressBar: {
      height: '100%',
      borderRadius: 10,
      backgroundColor:
        '#E96A9D',
    },

    progressDescription: {
      color: '#777777',
      fontSize: 12,
      marginTop: 10,
    },

    warningProgress: {
      backgroundColor:
        '#E5B04F',
    },

    dangerProgress: {
      backgroundColor:
        '#D85B64',
    },

    warningText: {
      color: '#B68124',
    },

    dangerText: {
      color: '#C54D58',
    },

    sectionHeader: {
      marginTop: 28,
      marginBottom: 13,

      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    sectionTitle: {
      fontSize: 19,
      fontWeight: '600',
    },

    budgetCount: {
      color: '#888888',
      fontSize: 12,
    },

    budgetCard: {
      backgroundColor:
        '#FFFFFF',

      borderRadius: 17,

      borderWidth: 1,
      borderColor: '#EEEEEE',

      padding: 17,

      marginBottom: 12,
    },

    budgetTop: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    categoryContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    categoryDot: {
      width: 17,
      height: 17,
      borderRadius: 9,
      marginRight: 11,
    },

    categoryName: {
      fontSize: 16,
      fontWeight: '600',
    },

    limitText: {
      color: '#888888',
      fontSize: 12,
      marginTop: 3,
    },

    arrow: {
      fontSize: 28,
      color: '#555555',
    },

    amountRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      marginTop: 17,
    },

    spentText: {
      fontSize: 12,
      color: '#666666',
    },

    availableText: {
      fontSize: 12,
      color: '#558B5B',
      fontWeight: '500',
    },

    budgetProgressBackground: {
      height: 8,
      borderRadius: 10,
      backgroundColor:
        '#EEEEEE',

      marginTop: 11,

      overflow: 'hidden',
    },

    budgetProgress: {
      height: '100%',
      borderRadius: 10,
      backgroundColor:
        '#E96A9D',
    },

    statusRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      marginTop: 9,
    },

    statusText: {
      color: '#558B5B',
      fontSize: 11,
    },

    percentage: {
      color: '#555555',
      fontSize: 11,
      fontWeight: '600',
    },

    emptyCard: {
      backgroundColor:
        '#FFFFFF',

      borderRadius: 17,

      borderWidth: 1,
      borderColor: '#EEEEEE',

      padding: 28,

      alignItems: 'center',
    },

    emptyTitle: {
      fontSize: 17,
      fontWeight: '600',
    },

    emptyText: {
      color: '#777777',
      fontSize: 13,
      textAlign: 'center',
      marginTop: 7,
    },

    createButton: {
      backgroundColor:
        '#FDEAF1',

      borderRadius: 13,
      paddingHorizontal: 20,
      paddingVertical: 12,
      marginTop: 18,
    },

    createButtonText: {
      color: '#B63F70',
      fontWeight: '600',
    },

    addButton: {
      backgroundColor:
        '#E96A9D',

      borderRadius: 15,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 18,
    },

    addButtonText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '600',
    },
  });