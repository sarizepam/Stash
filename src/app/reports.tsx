import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  BarChart,
  LineChart,
  PieChart,
} from 'react-native-chart-kit';

import {
  getAccountUsageReport,
  getAccountsReport,
  getExpensesByCategory,
  getExpensesByMonth,
  getGoalsReport,
  getReportHistory,
  getReportStatistics,
  getReportSummary,
  getUserById,
} from '../database/database';

import {
  getSessionUserId,
} from '../services/session';

import {
  exportFinancialReportPDF,
} from '../services/reportPdf';

/* =========================================================
   TIPOS
   ========================================================= */

type Period =
  | 'all'
  | 'currentMonth'
  | 'previousMonth'
  | 'currentYear';

type User = {
  id: number;
  nombre: string;
  correo: string;
};

type ReportSummary = {
  saldoDisponible: number;
  totalGastos: number;
  totalAhorrado: number;
  objetivoAhorro: number;
  porcentajeAhorro: number;
  movimientos: number;
  totalCuentas: number;
};

type ReportStatistics = {
  totalGastos: number;
  gastoPromedio: number;
  gastoMayor: number;
  movimientos: number;

  categoriaPrincipal: string;
  categoriaPrincipalColor: string | null;
  categoriaPrincipalTotal: number;

  cuentaMasUtilizada: string;
  cuentaMasUtilizadaTipo: string;
  cuentaMasUtilizadaMovimientos: number;
  cuentaMasUtilizadaTotal: number;
};

type CategoryExpense = {
  categoria_id: number | null;
  categoria: string;
  color: string | null;
  total: number;
  movimientos: number;
  porcentaje: number;
};

type MonthlyExpense = {
  mes: string;
  total: number;
  movimientos: number;
};

type AccountUsage = {
  cuenta_id: number;
  cuenta: string;
  tipo: string;
  color: string | null;
  movimientos: number;
  total_gastado: number;
};

type HistoryItem = {
  id: number;
  monto: number;
  fecha: string;
  nota: string | null;

  categoria_id: number | null;
  categoria: string;
  categoria_color: string | null;

  cuenta_id: number;
  cuenta: string;
  tipo_cuenta: string;
};

type AccountReport = {
  id: number;
  nombre: string;
  tipo: string;
  saldo_inicial: number;
  saldo_actual: number;
  color: string | null;
};

type GoalReport = {
  id: number;
  nombre: string;
  monto_objetivo: number;
  monto_acumulado: number;
  porcentaje: number;
  faltante: number;
};

/* =========================================================
   VALORES INICIALES
   ========================================================= */

const EMPTY_SUMMARY: ReportSummary = {
  saldoDisponible: 0,
  totalGastos: 0,
  totalAhorrado: 0,
  objetivoAhorro: 0,
  porcentajeAhorro: 0,
  movimientos: 0,
  totalCuentas: 0,
};

const EMPTY_STATISTICS: ReportStatistics = {
  totalGastos: 0,
  gastoPromedio: 0,
  gastoMayor: 0,
  movimientos: 0,

  categoriaPrincipal: 'Sin datos',
  categoriaPrincipalColor: null,
  categoriaPrincipalTotal: 0,

  cuentaMasUtilizada: 'Sin datos',
  cuentaMasUtilizadaTipo: '',
  cuentaMasUtilizadaMovimientos: 0,
  cuentaMasUtilizadaTotal: 0,
};

const SCREEN_WIDTH =
  Dimensions.get('window').width;

const CHART_WIDTH =
  SCREEN_WIDTH - 72;

/* =========================================================
   PANTALLA
   ========================================================= */

export default function ReportsScreen() {
  const [period, setPeriod] =
    useState<Period>('all');

  const [user, setUser] =
    useState<User | null>(null);

  const [summary, setSummary] =
    useState<ReportSummary>(
      EMPTY_SUMMARY
    );

  const [
    statistics,
    setStatistics,
  ] =
    useState<ReportStatistics>(
      EMPTY_STATISTICS
    );

  const [
    expensesByCategory,
    setExpensesByCategory,
  ] =
    useState<CategoryExpense[]>(
      []
    );

  const [
    expensesByMonth,
    setExpensesByMonth,
  ] =
    useState<MonthlyExpense[]>(
      []
    );

  const [
    accountUsage,
    setAccountUsage,
  ] =
    useState<AccountUsage[]>(
      []
    );

  const [history, setHistory] =
    useState<HistoryItem[]>([]);

  const [accounts, setAccounts] =
    useState<AccountReport[]>([]);

  const [goals, setGoals] =
    useState<GoalReport[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [
    exportingPdf,
    setExportingPdf,
  ] = useState(false);

  /* =======================================================
     CARGA
     ======================================================= */

  async function loadReport(
    selectedPeriod: Period
  ) {
    try {
      setLoading(true);

      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      const {
        startDate,
        endDate,
      } =
        getPeriodDates(
          selectedPeriod
        );

      const [
        userData,
        summaryData,
        statisticsData,
        categoryData,
        monthlyData,
        usageData,
        historyData,
        accountsData,
        goalsData,
      ] = await Promise.all([
        getUserById(userId),

        getReportSummary(
          userId,
          startDate,
          endDate
        ),

        getReportStatistics(
          userId,
          startDate,
          endDate
        ),

        getExpensesByCategory(
          userId,
          startDate,
          endDate
        ),

        getExpensesByMonth(
          userId,
          startDate,
          endDate
        ),

        getAccountUsageReport(
          userId,
          startDate,
          endDate
        ),

        getReportHistory(
          userId,
          startDate,
          endDate
        ),

        getAccountsReport(userId),

        getGoalsReport(userId),
      ]);

      setUser(
        userData as User | null
      );

      setSummary(
        summaryData as ReportSummary
      );

      setStatistics(
        statisticsData as ReportStatistics
      );

      setExpensesByCategory(
        categoryData as CategoryExpense[]
      );

      setExpensesByMonth(
        monthlyData as MonthlyExpense[]
      );

      setAccountUsage(
        usageData as AccountUsage[]
      );

      setHistory(
        historyData as HistoryItem[]
      );

      setAccounts(
        accountsData as AccountReport[]
      );

      setGoals(
        goalsData as GoalReport[]
      );
    } catch (error) {
      console.error(
        'Error al cargar reportes:',
        error
      );

      Alert.alert(
        'Error',
        'No se pudo cargar el reporte.'
      );
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadReport(period);
    }, [period])
  );

  /* =======================================================
     PDF
     ======================================================= */

  async function handleExportPDF() {
    if (!user) {
      Alert.alert(
        'Error',
        'No se pudo obtener la información del usuario.'
      );

      return;
    }

    try {
      setExportingPdf(true);

      await exportFinancialReportPDF({
        user: {
          nombre: user.nombre,
          correo: user.correo,
        },

        periodLabel:
          getPeriodLabel(period),

        summary,

        statistics,

        categories:
          expensesByCategory,

        accounts,

        goals,

        history,
      });
    } catch (error: any) {
      console.error(
        'Error al exportar PDF:',
        error
      );

      Alert.alert(
        'Error',
        error?.message ||
          'No se pudo generar el PDF.'
      );
    } finally {
      setExportingPdf(false);
    }
  }

  /* =======================================================
     GRÁFICAS
     ======================================================= */

  const pieData =
    expensesByCategory.map(
      (item, index) => ({
        name: item.categoria,

        amount: item.total,

        color:
          item.color ||
          getFallbackColor(index),

        legendFontColor:
          '#555555',

        legendFontSize: 12,
      })
    );

  const lineData = {
    labels:
      expensesByMonth.map(
        (item) =>
          formatMonth(item.mes)
      ),

    datasets: [
      {
        data:
          expensesByMonth.map(
            (item) =>
              Number(
                item.total
              )
          ),
      },
    ],
  };

  const accountBarItems =
    accountUsage
      .filter(
        (item) =>
          item.movimientos > 0
      )
      .slice(0, 6);

  const barData = {
    labels:
      accountBarItems.map(
        (item) =>
          shortenText(
            item.cuenta,
            8
          )
      ),

    datasets: [
      {
        data:
          accountBarItems.map(
            (item) =>
              Number(
                item.total_gastado
              )
          ),
      },
    ],
  };

  const savingsPercentage =
    Math.min(
      Math.max(
        summary.porcentajeAhorro,
        0
      ),
      100
    );

  /* =======================================================
     RENDER
     ======================================================= */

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
          Reportes
        </Text>

        <View
          style={styles.headerSpace}
        />
      </View>

      <Text
        style={styles.subtitle}
      >
        Resumen completo de tus
        finanzas
      </Text>

      <Text
        style={styles.sectionTitle}
      >
        Periodo
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        style={styles.filters}
      >
        <FilterButton
          label="Todo"
          active={
            period === 'all'
          }
          onPress={() =>
            setPeriod('all')
          }
        />

        <FilterButton
          label="Este mes"
          active={
            period ===
            'currentMonth'
          }
          onPress={() =>
            setPeriod(
              'currentMonth'
            )
          }
        />

        <FilterButton
          label="Mes anterior"
          active={
            period ===
            'previousMonth'
          }
          onPress={() =>
            setPeriod(
              'previousMonth'
            )
          }
        />

        <FilterButton
          label="Este año"
          active={
            period ===
            'currentYear'
          }
          onPress={() =>
            setPeriod(
              'currentYear'
            )
          }
        />
      </ScrollView>

      {loading ? (
        <View
          style={
            styles.loadingContainer
          }
        >
          <Text
            style={styles.loadingText}
          >
            Cargando reporte...
          </Text>
        </View>
      ) : (
        <>
          <Text
            style={
              styles.sectionTitle
            }
          >
            Resumen financiero
          </Text>

          <View
            style={styles.grid}
          >
            <SummaryCard
              title="Disponible"
              value={formatMoney(
                summary.saldoDisponible
              )}
              backgroundColor="#DDF3DF"
            />

            <SummaryCard
              title="Gastos"
              value={formatMoney(
                summary.totalGastos
              )}
              backgroundColor="#F8DCE6"
            />

            <SummaryCard
              title="Ahorrado"
              value={formatMoney(
                summary.totalAhorrado
              )}
              backgroundColor="#E8DDF6"
            />

            <SummaryCard
              title="Movimientos"
              value={String(
                summary.movimientos
              )}
              backgroundColor="#F8EDC9"
            />
          </View>

          <View
            style={
              styles.savingsCard
            }
          >
            <View
              style={
                styles.cardTitleRow
              }
            >
              <Text
                style={
                  styles.cardTitle
                }
              >
                Progreso de ahorro
              </Text>

              <Text
                style={
                  styles.percentage
                }
              >
                {Math.round(
                  savingsPercentage
                )}
                %
              </Text>
            </View>

            <Text
              style={
                styles.savingsText
              }
            >
              {formatMoney(
                summary.totalAhorrado
              )}
              {' de '}
              {formatMoney(
                summary.objetivoAhorro
              )}
            </Text>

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
                      `${savingsPercentage}%`,
                  },
                ]}
              />
            </View>
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Estadísticas
          </Text>

          <View
            style={
              styles.statisticsCard
            }
          >
            <StatisticRow
              label="Gasto promedio"
              value={formatMoney(
                statistics.gastoPromedio
              )}
            />

            <StatisticRow
              label="Gasto más alto"
              value={formatMoney(
                statistics.gastoMayor
              )}
            />

            <StatisticRow
              label="Categoría principal"
              value={
                statistics.categoriaPrincipal
              }
            />

            <StatisticRow
              label="Gastado en esa categoría"
              value={formatMoney(
                statistics.categoriaPrincipalTotal
              )}
            />

            <StatisticRow
              label="Cuenta más utilizada"
              value={
                statistics.cuentaMasUtilizada
              }
            />

            <StatisticRow
              label="Movimientos con esa cuenta"
              value={String(
                statistics.cuentaMasUtilizadaMovimientos
              )}
              last
            />
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Gastos por categoría
          </Text>

          <View
            style={styles.chartCard}
          >
            {pieData.length > 0 ? (
              <>
                <PieChart
                  data={pieData}
                  width={CHART_WIDTH}
                  height={220}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="5"
                  absolute
                  chartConfig={
                    chartConfig
                  }
                />

                <View
                  style={
                    styles.categoryList
                  }
                >
                  {expensesByCategory.map(
                    (
                      item,
                      index
                    ) => (
                      <View
                        key={
                          item.categoria_id ??
                          `category-${index}`
                        }
                        style={
                          styles.categoryRow
                        }
                      >
                        <View
                          style={[
                            styles.categoryDot,
                            {
                              backgroundColor:
                                item.color ||
                                getFallbackColor(
                                  index
                                ),
                            },
                          ]}
                        />

                        <Text
                          style={
                            styles.categoryName
                          }
                        >
                          {
                            item.categoria
                          }
                        </Text>

                        <Text
                          style={
                            styles.categoryPercentage
                          }
                        >
                          {item.porcentaje.toFixed(
                            1
                          )}
                          %
                        </Text>

                        <Text
                          style={
                            styles.categoryAmount
                          }
                        >
                          {formatMoney(
                            item.total
                          )}
                        </Text>
                      </View>
                    )
                  )}
                </View>
              </>
            ) : (
              <EmptyChart />
            )}
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Evolución de gastos
          </Text>

          <View
            style={styles.chartCard}
          >
            {expensesByMonth.length >
            0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                  false
                }
              >
                <LineChart
                  data={lineData}
                  width={Math.max(
                    CHART_WIDTH,
                    expensesByMonth.length *
                      75
                  )}
                  height={230}
                  chartConfig={
                    chartConfig
                  }
                  bezier
                  fromZero
                  yAxisLabel="$"
                  style={
                    styles.chart
                  }
                />
              </ScrollView>
            ) : (
              <EmptyChart />
            )}
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Gastos por cuenta
          </Text>

          <View
            style={styles.chartCard}
          >
            {accountBarItems.length >
            0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                  false
                }
              >
                <BarChart
                  data={barData}
                  width={Math.max(
                    CHART_WIDTH,
                    accountBarItems.length *
                      75
                  )}
                  height={230}
                  yAxisLabel="$"
                  yAxisSuffix=""
                  fromZero
                  showValuesOnTopOfBars
                  chartConfig={
                    chartConfig
                  }
                  style={
                    styles.chart
                  }
                />
              </ScrollView>
            ) : (
              <EmptyChart />
            )}
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Metas de ahorro
          </Text>

          <View
            style={styles.listCard}
          >
            {goals.length === 0 ? (
              <Text
                style={
                  styles.emptyText
                }
              >
                No tienes metas
                registradas.
              </Text>
            ) : (
              goals.map(
                (goal, index) => {
                  const percentage =
                    Math.min(
                      Math.max(
                        goal.porcentaje,
                        0
                      ),
                      100
                    );

                  return (
                    <View
                      key={goal.id}
                      style={[
                        styles.goalItem,
                        index ===
                          goals.length -
                            1 &&
                          styles.lastItem,
                      ]}
                    >
                      <View
                        style={
                          styles.goalHeader
                        }
                      >
                        <Text
                          style={
                            styles.goalName
                          }
                        >
                          {
                            goal.nombre
                          }
                        </Text>

                        <Text
                          style={
                            styles.goalPercentage
                          }
                        >
                          {Math.round(
                            percentage
                          )}
                          %
                        </Text>
                      </View>

                      <Text
                        style={
                          styles.goalAmount
                        }
                      >
                        {formatMoney(
                          goal.monto_acumulado
                        )}
                        {' / '}
                        {formatMoney(
                          goal.monto_objetivo
                        )}
                      </Text>

                      <View
                        style={
                          styles.goalProgressBackground
                        }
                      >
                        <View
                          style={[
                            styles.goalProgress,
                            {
                              width:
                                `${percentage}%`,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                }
              )
            )}
          </View>

          <Text
            style={
              styles.sectionTitle
            }
          >
            Cuentas
          </Text>

          <View
            style={styles.listCard}
          >
            {accounts.length === 0 ? (
              <Text
                style={
                  styles.emptyText
                }
              >
                No tienes cuentas
                registradas.
              </Text>
            ) : (
              accounts.map(
                (
                  account,
                  index
                ) => (
                  <Pressable
                    key={
                      account.id
                    }
                    style={[
                      styles.accountRow,
                      index ===
                        accounts.length -
                          1 &&
                        styles.lastItem,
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
                        styles.accountDot,
                        {
                          backgroundColor:
                            account.color ||
                            '#CCCCCC',
                        },
                      ]}
                    />

                    <View
                      style={
                        styles.accountInfo
                      }
                    >
                      <Text
                        style={
                          styles.accountName
                        }
                      >
                        {
                          account.nombre
                        }
                      </Text>

                      <Text
                        style={
                          styles.accountType
                        }
                      >
                        {
                          account.tipo
                        }
                      </Text>
                    </View>

                    <Text
                      style={
                        styles.accountBalance
                      }
                    >
                      {formatMoney(
                        account.saldo_actual
                      )}
                    </Text>
                  </Pressable>
                )
              )
            )}
          </View>

          <View
            style={
              styles.historyHeader
            }
          >
            <Text
              style={
                styles.sectionTitleNoMargin
              }
            >
              Historial
            </Text>

            <Text
              style={
                styles.historyCount
              }
            >
              {history.length}{' '}
              movimientos
            </Text>
          </View>

          <View
            style={styles.listCard}
          >
            {history.length === 0 ? (
              <Text
                style={
                  styles.emptyText
                }
              >
                No hay movimientos
                en este periodo.
              </Text>
            ) : (
              history.map(
                (
                  item,
                  index
                ) => (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.historyItem,
                      index ===
                        history.length -
                          1 &&
                        styles.lastItem,
                    ]}
                    onPress={() =>
                      router.push({
                        pathname:
                          '/expense-detail',
                        params: {
                          id: String(
                            item.id
                          ),
                        },
                      })
                    }
                  >
                    <View
                      style={[
                        styles.historyDot,
                        {
                          backgroundColor:
                            item.categoria_color ||
                            '#D5D5D5',
                        },
                      ]}
                    />

                    <View
                      style={
                        styles.historyInfo
                      }
                    >
                      <Text
                        style={
                          styles.historyCategory
                        }
                      >
                        {
                          item.categoria
                        }
                      </Text>

                      <Text
                        style={
                          styles.historyDescription
                        }
                      >
                        {item.nota ||
                          item.cuenta}
                      </Text>

                      <Text
                        style={
                          styles.historyDate
                        }
                      >
                        {formatDate(
                          item.fecha
                        )}
                        {' · '}
                        {item.cuenta}
                      </Text>
                    </View>

                    <Text
                      style={
                        styles.historyAmount
                      }
                    >
                      -
                      {formatMoney(
                        item.monto
                      )}
                    </Text>
                  </Pressable>
                )
              )
            )}
          </View>

          <Pressable
            style={[
              styles.pdfButton,
              exportingPdf &&
                styles.disabledButton,
            ]}
            onPress={
              handleExportPDF
            }
            disabled={
              exportingPdf
            }
          >
            <Text
              style={
                styles.pdfButtonText
              }
            >
              {exportingPdf
                ? 'Generando PDF...'
                : 'Exportar reporte en PDF'}
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

/* =========================================================
   COMPONENTES
   ========================================================= */

function FilterButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[
        styles.filterButton,
        active &&
          styles.filterButtonActive,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.filterText,
          active &&
            styles.filterTextActive,
        ]}
      >
        {label}
      </Text>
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

function StatisticRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.statisticRow,
        last &&
          styles.lastItem,
      ]}
    >
      <Text
        style={
          styles.statisticLabel
        }
      >
        {label}
      </Text>

      <Text
        style={
          styles.statisticValue
        }
      >
        {value}
      </Text>
    </View>
  );
}

function EmptyChart() {
  return (
    <View
      style={
        styles.emptyChart
      }
    >
      <Text
        style={styles.emptyText}
      >
        No hay suficientes datos
        para mostrar esta gráfica.
      </Text>
    </View>
  );
}

/* =========================================================
   FECHAS
   ========================================================= */

function getPeriodDates(
  period: Period
) {
  const now = new Date();

  if (period === 'all') {
    return {
      startDate: undefined,
      endDate: undefined,
    };
  }

  if (
    period === 'currentMonth'
  ) {
    const start =
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      );

    const end =
      new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
      );

    return {
      startDate:
        toDatabaseDate(start),

      endDate:
        toDatabaseDate(end),
    };
  }

  if (
    period === 'previousMonth'
  ) {
    const start =
      new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        1
      );

    const end =
      new Date(
        now.getFullYear(),
        now.getMonth(),
        0
      );

    return {
      startDate:
        toDatabaseDate(start),

      endDate:
        toDatabaseDate(end),
    };
  }

  const start =
    new Date(
      now.getFullYear(),
      0,
      1
    );

  const end =
    new Date(
      now.getFullYear(),
      11,
      31
    );

  return {
    startDate:
      toDatabaseDate(start),

    endDate:
      toDatabaseDate(end),
  };
}

function toDatabaseDate(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0');

  const day =
    String(
      date.getDate()
    ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getPeriodLabel(
  period: Period
) {
  if (period === 'all') {
    return 'Todo el historial';
  }

  if (
    period === 'currentMonth'
  ) {
    return 'Mes actual';
  }

  if (
    period === 'previousMonth'
  ) {
    return 'Mes anterior';
  }

  return 'Año actual';
}

/* =========================================================
   FORMATOS
   ========================================================= */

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

function formatDate(
  date: string
) {
  const parts =
    date.split('-');

  if (
    parts.length !== 3
  ) {
    return date;
  }

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatMonth(
  value: string
) {
  const [
    year,
    month,
  ] = value.split('-');

  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];

  return `${
    months[
      Number(month) - 1
    ] || month
  } ${year.slice(-2)}`;
}

function shortenText(
  value: string,
  maxLength: number
) {
  if (
    value.length <= maxLength
  ) {
    return value;
  }

  return `${value.slice(
    0,
    maxLength
  )}…`;
}

function getFallbackColor(
  index: number
) {
  const colors = [
    '#8DBD91',
    '#76AEDD',
    '#E5A3C2',
    '#E8D27C',
    '#E56A70',
    '#B49ADE',
    '#9DC8C8',
    '#D6A57A',
  ];

  return colors[
    index % colors.length
  ];
}

/* =========================================================
   GRÁFICAS
   ========================================================= */

const chartConfig = {
  backgroundGradientFrom:
    '#FFFFFF',

  backgroundGradientTo:
    '#FFFFFF',

  decimalPlaces: 0,

  color: (
    opacity = 1
  ) =>
    `rgba(233, 106, 157, ${opacity})`,

  labelColor: (
    opacity = 1
  ) =>
    `rgba(80, 80, 80, ${opacity})`,

  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: '#E96A9D',
  },

  propsForBackgroundLines: {
    stroke: '#EEEEEE',
  },
};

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
      paddingBottom: 70,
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
      color: '#222222',
    },

    headerSpace: {
      width: 30,
    },

    subtitle: {
      textAlign: 'center',
      color: '#777777',
      fontSize: 14,
      marginTop: 3,
      marginBottom: 30,
    },

    sectionTitle: {
      fontSize: 19,
      fontWeight: '600',
      color: '#222222',
      marginTop: 25,
      marginBottom: 13,
    },

    sectionTitleNoMargin: {
      fontSize: 19,
      fontWeight: '600',
      color: '#222222',
    },

    filters: {
      marginBottom: 5,
    },

    filterButton: {
      paddingHorizontal: 17,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E4E4E4',
      marginRight: 9,
    },

    filterButtonActive: {
      backgroundColor:
        '#E96A9D',
      borderColor:
        '#E96A9D',
    },

    filterText: {
      color: '#555555',
      fontSize: 14,
    },

    filterTextActive: {
      color: '#FFFFFF',
      fontWeight: '600',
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
      minHeight: 105,
      borderRadius: 17,
      padding: 16,
      marginBottom: 12,
      justifyContent:
        'space-between',
    },

    summaryLabel: {
      fontSize: 13,
      color: '#555555',
    },

    summaryValue: {
      fontSize: 20,
      fontWeight: '700',
      color: '#222222',
      marginTop: 12,
    },

    savingsCard: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 17,
      padding: 18,
      marginTop: 8,
      borderWidth: 1,
      borderColor: '#EEEEEE',
    },

    cardTitleRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
    },

    percentage: {
      fontSize: 18,
      fontWeight: '700',
      color: '#E96A9D',
    },

    savingsText: {
      color: '#666666',
      marginTop: 8,
    },

    progressBackground: {
      height: 9,
      borderRadius: 10,
      backgroundColor:
        '#F2E1E8',
      marginTop: 15,
      overflow: 'hidden',
    },

    progressBar: {
      height: '100%',
      backgroundColor:
        '#E96A9D',
      borderRadius: 10,
    },

    statisticsCard: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 17,
      paddingHorizontal: 18,
      borderWidth: 1,
      borderColor: '#EEEEEE',
    },

    statisticRow: {
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEEEEE',
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
      gap: 10,
    },

    statisticLabel: {
      color: '#666666',
      fontSize: 14,
      flex: 1,
    },

    statisticValue: {
      fontSize: 14,
      fontWeight: '600',
      color: '#222222',
      maxWidth: '48%',
      textAlign: 'right',
    },

    chartCard: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 17,
      paddingVertical: 15,
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: '#EEEEEE',
      overflow: 'hidden',
    },

    chart: {
      borderRadius: 15,
    },

    categoryList: {
      paddingHorizontal: 12,
      marginTop: 5,
    },

    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 9,
    },

    categoryDot: {
      width: 11,
      height: 11,
      borderRadius: 6,
      marginRight: 9,
    },

    categoryName: {
      flex: 1,
      fontSize: 13,
      color: '#444444',
    },

    categoryPercentage: {
      fontSize: 12,
      color: '#777777',
      marginRight: 12,
    },

    categoryAmount: {
      fontSize: 13,
      fontWeight: '600',
      minWidth: 75,
      textAlign: 'right',
    },

    emptyChart: {
      paddingVertical: 50,
      paddingHorizontal: 25,
      alignItems: 'center',
    },

    emptyText: {
      color: '#888888',
      textAlign: 'center',
      fontSize: 14,
    },

    listCard: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 17,
      paddingHorizontal: 17,
      borderWidth: 1,
      borderColor: '#EEEEEE',
    },

    goalItem: {
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEEEEE',
    },

    goalHeader: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
    },

    goalName: {
      fontSize: 15,
      fontWeight: '600',
    },

    goalPercentage: {
      color: '#E96A9D',
      fontWeight: '600',
    },

    goalAmount: {
      color: '#777777',
      fontSize: 13,
      marginTop: 6,
    },

    goalProgressBackground: {
      height: 7,
      borderRadius: 10,
      backgroundColor:
        '#F2E1E8',
      marginTop: 11,
      overflow: 'hidden',
    },

    goalProgress: {
      height: '100%',
      borderRadius: 10,
      backgroundColor:
        '#E96A9D',
    },

    accountRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEEEEE',
    },

    accountDot: {
      width: 16,
      height: 16,
      borderRadius: 8,
      marginRight: 12,
    },

    accountInfo: {
      flex: 1,
    },

    accountName: {
      fontSize: 15,
      fontWeight: '600',
    },

    accountType: {
      color: '#888888',
      fontSize: 12,
      marginTop: 3,
    },

    accountBalance: {
      fontWeight: '600',
      fontSize: 14,
    },

    historyHeader: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
      marginTop: 27,
      marginBottom: 13,
    },

    historyCount: {
      color: '#888888',
      fontSize: 12,
    },

    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEEEEE',
    },

    historyDot: {
      width: 13,
      height: 13,
      borderRadius: 7,
      marginRight: 12,
    },

    historyInfo: {
      flex: 1,
    },

    historyCategory: {
      fontSize: 14,
      fontWeight: '600',
    },

    historyDescription: {
      color: '#666666',
      fontSize: 12,
      marginTop: 3,
    },

    historyDate: {
      color: '#999999',
      fontSize: 11,
      marginTop: 3,
    },

    historyAmount: {
      color: '#C84D67',
      fontWeight: '600',
      fontSize: 14,
    },

    lastItem: {
      borderBottomWidth: 0,
    },

    pdfButton: {
      backgroundColor:
        '#E96A9D',
      borderRadius: 16,
      paddingVertical: 17,
      alignItems: 'center',
      marginTop: 35,
    },

    pdfButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },

    disabledButton: {
      opacity: 0.6,
    },
  });