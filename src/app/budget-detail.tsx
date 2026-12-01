import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  deleteBudget,
  getBudgetById,
  getCategories,
  updateBudget,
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

type Category = {
  id: number;
  nombre: string;
  color: string | null;
};

export default function BudgetDetailScreen() {
  const params =
    useLocalSearchParams<{
      id?: string;
    }>();

  const budgetId =
    Number(params.id);

  const [budget, setBudget] =
    useState<Budget | null>(
      null
    );

  const [
    categories,
    setCategories,
  ] =
    useState<Category[]>([]);

  const [
    selectedCategory,
    setSelectedCategory,
  ] =
    useState<number | null>(
      null
    );

  const [amount, setAmount] =
    useState('');

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const [saving, setSaving] =
    useState(false);

  async function loadData() {
    try {
      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      const [
        budgetData,
        categoriesData,
      ] = await Promise.all([
        getBudgetById(
          budgetId,
          userId
        ),

        getCategories(userId),
      ]);

      const result =
        budgetData as Budget | null;

      if (!result) {
        Alert.alert(
          'Error',
          'El presupuesto no existe.'
        );

        router.back();
        return;
      }

      setBudget(result);

      setCategories(
        categoriesData as Category[]
      );

      setSelectedCategory(
        result.categoria_id
      );

      setAmount(
        String(
          result.monto_limite
        )
      );

      setSelectedDate(
        getDateFromPeriod(
          result.periodo
        )
      );
    } catch (error) {
      console.error(
        'Error al cargar presupuesto:',
        error
      );
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (
        Number.isFinite(
          budgetId
        )
      ) {
        loadData();
      }
    }, [budgetId])
  );

  async function handleSave() {
    if (!selectedCategory) {
      Alert.alert(
        'Categoría requerida',
        'Selecciona una categoría.'
      );

      return;
    }

    const numericAmount =
      Number(
        amount.replace(
          ',',
          '.'
        )
      );

    if (
      !numericAmount ||
      numericAmount <= 0
    ) {
      Alert.alert(
        'Monto incorrecto',
        'El límite debe ser mayor que cero.'
      );

      return;
    }

    try {
      setSaving(true);

      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      await updateBudget(
        budgetId,
        userId,
        selectedCategory,
        numericAmount,
        getPeriod(
          selectedDate
        )
      );

      await loadData();

      Alert.alert(
        'Presupuesto actualizado',
        'Los cambios se guardaron correctamente.'
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message ||
          'No se pudo actualizar el presupuesto.'
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert(
      'Eliminar presupuesto',
      '¿Seguro que quieres eliminar este presupuesto? Los gastos registrados no se eliminarán.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',

          onPress: async () => {
            try {
              const userId =
                await getSessionUserId();

              if (!userId) {
                router.replace(
                  '/'
                );
                return;
              }

              await deleteBudget(
                budgetId,
                userId
              );

              router.back();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error?.message ||
                  'No se pudo eliminar el presupuesto.'
              );
            }
          },
        },
      ]
    );
  }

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

  if (!budget) {
    return (
      <View
        style={
          styles.loadingContainer
        }
      >
        <Text
          style={styles.loadingText}
        >
          Cargando presupuesto...
        </Text>
      </View>
    );
  }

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
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.content
      }
      keyboardShouldPersistTaps="handled"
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
          Presupuesto
        </Text>

        <View
          style={styles.headerSpace}
        />
      </View>

      {/* ESTADO */}

      <View
        style={styles.statusCard}
      >
        <View
          style={
            styles.statusHeader
          }
        >
          <View
            style={[
              styles.categoryCircle,

              {
                backgroundColor:
                  budget.categoria_color ||
                  '#CCCCCC',
              },
            ]}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={
                styles.categoryName
              }
            >
              {budget.categoria}
            </Text>

            <Text
              style={styles.periodText}
            >
              {formatPeriod(
                budget.periodo
              )}
            </Text>
          </View>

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

        <View
          style={styles.moneyRow}
        >
          <View>
            <Text
              style={
                styles.moneyLabel
              }
            >
              Gastado
            </Text>

            <Text
              style={
                styles.moneyValue
              }
            >
              {formatMoney(
                budget.gastado
              )}
            </Text>
          </View>

          <View>
            <Text
              style={[
                styles.moneyLabel,
                {
                  textAlign:
                    'right',
                },
              ]}
            >
              {exceeded
                ? 'Excedido'
                : 'Disponible'}
            </Text>

            <Text
              style={[
                styles.moneyValue,

                exceeded &&
                  styles.dangerText,
              ]}
            >
              {formatMoney(
                Math.abs(
                  budget.disponible
                )
              )}
            </Text>
          </View>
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
                  `${visiblePercentage}%`,
              },

              warning &&
                styles.warningProgress,

              exceeded &&
                styles.dangerProgress,
            ]}
          />
        </View>
      </View>

      {/* EDITAR */}

      <Text
        style={styles.sectionTitle}
      >
        Editar presupuesto
      </Text>

      <Text style={styles.label}>
        Mes
      </Text>

      <View
        style={styles.monthSelector}
      >
        <Pressable
          onPress={previousMonth}
          style={styles.monthArrow}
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
          onPress={nextMonth}
          style={styles.monthArrow}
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

      <Text style={styles.label}>
        Categoría
      </Text>

      <View
        style={
          styles.categoriesContainer
        }
      >
        {categories.map(
          (category) => {
            const active =
              selectedCategory ===
              category.id;

            return (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryButton,

                  active &&
                    styles.categoryButtonActive,
                ]}
                onPress={() =>
                  setSelectedCategory(
                    category.id
                  )
                }
              >
                <View
                  style={[
                    styles.categoryDot,

                    {
                      backgroundColor:
                        category.color ||
                        '#CCCCCC',
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.categoryText,

                    active &&
                      styles.categoryTextActive,
                  ]}
                >
                  {category.nombre}
                </Text>
              </Pressable>
            );
          }
        )}
      </View>

      <Text style={styles.label}>
        Límite mensual
      </Text>

      <View
        style={
          styles.amountContainer
        }
      >
        <Text
          style={styles.currency}
        >
          $
        </Text>

        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
      </View>

      <Pressable
        style={[
          styles.saveButton,

          saving &&
            styles.disabledButton,
        ]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text
          style={
            styles.saveButtonText
          }
        >
          {saving
            ? 'Guardando...'
            : 'Guardar cambios'}
        </Text>
      </Pressable>

      <Pressable
        style={
          styles.deleteButton
        }
        onPress={handleDelete}
      >
        <Text
          style={
            styles.deleteButtonText
          }
        >
          Eliminar presupuesto
        </Text>
      </Pressable>
    </ScrollView>
  );
}

/* UTILIDADES */

function getDateFromPeriod(
  period: string
) {
  const [
    year,
    month,
  ] = period.split('-');

  return new Date(
    Number(year),
    Number(month) - 1,
    1
  );
}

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

function formatPeriod(
  period: string
) {
  return formatMonthTitle(
    getDateFromPeriod(period)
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

/* ESTILOS */

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        '#FFFFFF',
    },

    loadingContainer: {
      flex: 1,
      justifyContent:
        'center',
      alignItems: 'center',
      backgroundColor:
        '#FFFFFF',
    },

    loadingText: {
      color: '#777777',
    },

    content: {
      paddingHorizontal: 24,
      paddingTop: 58,
      paddingBottom: 60,
    },

    header: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
      marginBottom: 25,
    },

    back: {
      fontSize: 40,
    },

    title: {
      fontSize: 22,
      fontWeight: '600',
    },

    headerSpace: {
      width: 30,
    },

    statusCard: {
      backgroundColor:
        '#FAF5F7',

      borderRadius: 18,
      padding: 18,
    },

    statusHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    categoryCircle: {
      width: 19,
      height: 19,
      borderRadius: 10,
      marginRight: 11,
    },

    categoryName: {
      fontSize: 17,
      fontWeight: '600',
    },

    periodText: {
      fontSize: 12,
      color: '#888888',
      marginTop: 3,
      textTransform:
        'capitalize',
    },

    percentage: {
      color: '#E96A9D',
      fontWeight: '700',
      fontSize: 17,
    },

    moneyRow: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      marginTop: 24,
    },

    moneyLabel: {
      color: '#777777',
      fontSize: 12,
    },

    moneyValue: {
      fontSize: 18,
      fontWeight: '700',
      marginTop: 4,
    },

    progressBackground: {
      height: 9,
      borderRadius: 10,
      backgroundColor:
        '#E9DDE2',
      marginTop: 18,
      overflow: 'hidden',
    },

    progressBar: {
      height: '100%',
      borderRadius: 10,
      backgroundColor:
        '#E96A9D',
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

    sectionTitle: {
      fontSize: 19,
      fontWeight: '600',
      marginTop: 32,
      marginBottom: 7,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      marginTop: 18,
      marginBottom: 9,
    },

    monthSelector: {
      borderWidth: 1,
      borderColor: '#EEEEEE',
      borderRadius: 15,

      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',

      paddingHorizontal: 10,
      paddingVertical: 7,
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
      fontWeight: '600',
      textTransform:
        'capitalize',
    },

    categoriesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },

    categoryButton: {
      flexDirection: 'row',
      alignItems: 'center',

      paddingHorizontal: 12,
      paddingVertical: 9,

      borderRadius: 20,

      borderWidth: 1,
      borderColor: '#DDDDDD',
    },

    categoryButtonActive: {
      borderColor:
        '#E96A9D',

      backgroundColor:
        '#FDEAF1',
    },

    categoryDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginRight: 6,
    },

    categoryText: {
      fontSize: 13,
    },

    categoryTextActive: {
      color: '#B63F70',
      fontWeight: '600',
    },

    amountContainer: {
      borderWidth: 1,
      borderColor: '#DDDDDD',
      borderRadius: 15,

      flexDirection: 'row',
      alignItems: 'center',

      paddingHorizontal: 15,
    },

    currency: {
      fontSize: 21,
      fontWeight: '600',
    },

    amountInput: {
      flex: 1,
      marginLeft: 8,
      paddingVertical: 15,
      fontSize: 19,
    },

    saveButton: {
      backgroundColor:
        '#E96A9D',

      borderRadius: 15,
      paddingVertical: 17,
      alignItems: 'center',
      marginTop: 30,
    },

    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },

    deleteButton: {
      backgroundColor:
        '#FDECEF',

      borderRadius: 15,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 12,
    },

    deleteButtonText: {
      color: '#C84D5D',
      fontWeight: '600',
    },

    disabledButton: {
      opacity: 0.6,
    },
  });