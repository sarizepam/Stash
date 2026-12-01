import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  useEffect,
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
  createBudget,
  getCategories,
} from '../database/database';

import {
  getSessionUserId,
} from '../services/session';

type Category = {
  id: number;
  nombre: string;
  color: string | null;
};

export default function NewBudgetScreen() {
  const params =
    useLocalSearchParams<{
      period?: string;
    }>();

  const initialDate =
    getDateFromPeriod(
      params.period
    );

  const [selectedDate, setSelectedDate] =
    useState(initialDate);

  const [
    categories,
    setCategories,
  ] =
    useState<Category[]>([]);

  const [
    selectedCategory,
    setSelectedCategory,
  ] =
    useState<number | null>(null);

  const [amount, setAmount] =
    useState('');

  const [saving, setSaving] =
    useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const userId =
        await getSessionUserId();

      if (!userId) {
        router.replace('/');
        return;
      }

      const result =
        await getCategories(
          userId
        );

      setCategories(
        result as Category[]
      );
    } catch (error) {
      console.error(
        'Error al cargar categorías:',
        error
      );
    }
  }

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
        'Escribe un límite mayor que cero.'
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

      await createBudget(
        userId,
        selectedCategory,
        numericAmount,
        getPeriod(
          selectedDate
        )
      );

      Alert.alert(
        'Presupuesto creado',
        'El presupuesto se guardó correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () =>
              router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message ||
          'No se pudo crear el presupuesto.'
      );
    } finally {
      setSaving(false);
    }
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
          Nuevo presupuesto
        </Text>

        <View
          style={styles.headerSpace}
        />
      </View>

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
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      </View>

      <Text
        style={styles.helperText}
      >
        STASH comparará este límite
        con todos los gastos de la
        categoría durante el mes.
      </Text>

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
            : 'Crear presupuesto'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function getDateFromPeriod(
  period?: string
) {
  if (!period) {
    return new Date();
  }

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

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        '#FFFFFF',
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
      marginBottom: 30,
    },

    back: {
      fontSize: 40,
    },

    title: {
      fontSize: 21,
      fontWeight: '600',
    },

    headerSpace: {
      width: 30,
    },

    label: {
      fontSize: 15,
      fontWeight: '600',
      marginTop: 20,
      marginBottom: 10,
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
      paddingVertical: 8,
    },

    monthArrow: {
      width: 42,
      height: 42,
      justifyContent:
        'center',
      alignItems: 'center',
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
      gap: 9,
    },

    categoryButton: {
      flexDirection: 'row',
      alignItems: 'center',

      paddingHorizontal: 13,
      paddingVertical: 10,

      borderRadius: 20,

      borderWidth: 1,
      borderColor: '#DDDDDD',

      backgroundColor:
        '#FFFFFF',
    },

    categoryButtonActive: {
      backgroundColor:
        '#FDEAF1',

      borderColor:
        '#E96A9D',
    },

    categoryDot: {
      width: 11,
      height: 11,
      borderRadius: 6,
      marginRight: 7,
    },

    categoryText: {
      fontSize: 13,
    },

    categoryTextActive: {
      color: '#B63F70',
      fontWeight: '600',
    },

    amountContainer: {
      flexDirection: 'row',
      alignItems: 'center',

      borderWidth: 1,
      borderColor: '#DDDDDD',

      borderRadius: 15,

      paddingHorizontal: 16,
    },

    currency: {
      fontSize: 22,
      fontWeight: '600',
    },

    amountInput: {
      flex: 1,
      paddingVertical: 16,
      marginLeft: 8,
      fontSize: 20,
    },

    helperText: {
      fontSize: 12,
      color: '#888888',
      lineHeight: 18,
      marginTop: 9,
    },

    saveButton: {
      backgroundColor:
        '#E96A9D',

      borderRadius: 15,

      paddingVertical: 17,

      alignItems: 'center',

      marginTop: 35,
    },

    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },

    disabledButton: {
      opacity: 0.6,
    },
  });