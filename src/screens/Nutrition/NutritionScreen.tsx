import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import { FoodItem, MealEntry } from '../../types';
import { FOOD_DATABASE } from '../../utils/constants';
import ProgressBar from '../../components/common/ProgressBar';
import { getTodayDate, getProgressPercentage } from '../../utils/calculations';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export default function NutritionScreen() {
  const { state, addMealEntry } = useApp();
  const { user, todayMeals, todayStats } = state;

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFoods, setSelectedFoods] = useState<
    Array<{ food: FoodItem; quantity: number }>
  >([]);

  const calGoal = user?.dailyCalorieGoal || 2000;
  const calProgress = getProgressPercentage(todayStats.caloriesConsumed, calGoal);

  const totalMacros = todayMeals.reduce(
    (acc, m) => ({
      protein: acc.protein + m.totalProtein,
      carbs: acc.carbs + m.totalCarbs,
      fat: acc.fat + m.totalFat,
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );

  const mealTypes: Array<{ value: MealType; label: string; emoji: string; time: string }> = [
    { value: 'breakfast', label: 'الإفطار', emoji: '🌅', time: '7:00 - 10:00' },
    { value: 'lunch', label: 'الغداء', emoji: '☀️', time: '12:00 - 15:00' },
    { value: 'dinner', label: 'العشاء', emoji: '🌙', time: '19:00 - 22:00' },
    { value: 'snack', label: 'وجبة خفيفة', emoji: '🍎', time: 'أي وقت' },
  ];

  const filteredFoods = FOOD_DATABASE.filter((f) =>
    f.name.includes(searchQuery) ||
    f.category.includes(searchQuery)
  );

  const addFood = (food: FoodItem) => {
    setSelectedFoods((prev) => {
      const existing = prev.find((f) => f.food.id === food.id);
      if (existing) {
        return prev.map((f) =>
          f.food.id === food.id ? { ...f, quantity: f.quantity + 1 } : f
        );
      }
      return [...prev, { food, quantity: 1 }];
    });
  };

  const removeFood = (foodId: string) => {
    setSelectedFoods((prev) => prev.filter((f) => f.food.id !== foodId));
  };

  const updateQuantity = (foodId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFood(foodId);
      return;
    }
    setSelectedFoods((prev) =>
      prev.map((f) => (f.food.id === foodId ? { ...f, quantity } : f))
    );
  };

  const saveMeal = async () => {
    if (selectedFoods.length === 0) {
      Alert.alert('تنبيه', 'الرجاء إضافة طعام واحد على الأقل');
      return;
    }

    const multiplier = (food: FoodItem, qty: number) => qty;

    const meal: MealEntry = {
      id: Date.now().toString(),
      date: getTodayDate(),
      time: new Date().toTimeString().slice(0, 5),
      mealType: selectedMealType,
      foods: selectedFoods.map((f) => f.food),
      totalCalories: selectedFoods.reduce(
        (sum, f) => sum + (f.food.calories * f.quantity * f.food.serving) / 100,
        0
      ),
      totalProtein: selectedFoods.reduce(
        (sum, f) => sum + (f.food.protein * f.quantity * f.food.serving) / 100,
        0
      ),
      totalCarbs: selectedFoods.reduce(
        (sum, f) => sum + (f.food.carbs * f.quantity * f.food.serving) / 100,
        0
      ),
      totalFat: selectedFoods.reduce(
        (sum, f) => sum + (f.food.fat * f.quantity * f.food.serving) / 100,
        0
      ),
    };

    await addMealEntry(meal);
    setAddModalVisible(false);
    setSelectedFoods([]);
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>التغذية</Text>
          <Text style={styles.subtitle}>تتبع وجباتك اليومية</Text>
        </View>

        {/* Calorie Progress */}
        <View style={styles.calCard}>
          <View style={styles.calHeader}>
            <Text style={styles.calTitle}>السعرات الحرارية</Text>
            <Text style={[styles.calPercent, { color: calProgress >= 100 ? Colors.danger : Colors.primary }]}>
              {calProgress}%
            </Text>
          </View>
          <ProgressBar
            progress={calProgress}
            color={calProgress >= 100 ? Colors.danger : Colors.primary}
            height={10}
          />
          <View style={styles.calStats}>
            <View style={styles.calStat}>
              <Text style={styles.calStatValue}>{todayStats.caloriesConsumed}</Text>
              <Text style={styles.calStatLabel}>مستهلك</Text>
            </View>
            <View style={styles.calStat}>
              <Text style={[styles.calStatValue, { color: Colors.primary }]}>{calGoal}</Text>
              <Text style={styles.calStatLabel}>الهدف</Text>
            </View>
            <View style={styles.calStat}>
              <Text
                style={[
                  styles.calStatValue,
                  { color: calGoal - todayStats.caloriesConsumed < 0 ? Colors.danger : Colors.success },
                ]}
              >
                {Math.abs(calGoal - todayStats.caloriesConsumed)}
              </Text>
              <Text style={styles.calStatLabel}>
                {calGoal - todayStats.caloriesConsumed < 0 ? 'زائد' : 'متبقي'}
              </Text>
            </View>
          </View>
        </View>

        {/* Macros */}
        <View style={styles.macrosCard}>
          <Text style={styles.sectionTitle}>المغذيات الكبرى</Text>
          {[
            { name: 'بروتين', emoji: '🥩', value: totalMacros.protein, goal: 150, color: Colors.primary },
            { name: 'كربوهيدرات', emoji: '🍞', value: totalMacros.carbs, goal: 250, color: Colors.warning },
            { name: 'دهون', emoji: '🥑', value: totalMacros.fat, goal: 65, color: Colors.info },
          ].map((macro) => (
            <View key={macro.name} style={styles.macroRow}>
              <View style={styles.macroInfo}>
                <Text style={styles.macroEmoji}>{macro.emoji}</Text>
                <Text style={styles.macroName}>{macro.name}</Text>
              </View>
              <View style={styles.macroProgress}>
                <ProgressBar
                  progress={getProgressPercentage(macro.value, macro.goal)}
                  color={macro.color}
                  height={6}
                />
              </View>
              <Text style={[styles.macroValue, { color: macro.color }]}>
                {Math.round(macro.value)}g
              </Text>
            </View>
          ))}
        </View>

        {/* Meal Types */}
        {mealTypes.map((mealType) => {
          const mealsOfType = todayMeals.filter((m) => m.mealType === mealType.value);
          const totalCals = mealsOfType.reduce((sum, m) => sum + m.totalCalories, 0);

          return (
            <View key={mealType.value} style={styles.mealSection}>
              <View style={styles.mealSectionHeader}>
                <View style={styles.mealSectionLeft}>
                  <Text style={styles.mealTypeEmoji}>{mealType.emoji}</Text>
                  <View>
                    <Text style={styles.mealTypeName}>{mealType.label}</Text>
                    <Text style={styles.mealTypeTime}>{mealType.time}</Text>
                  </View>
                </View>
                <View style={styles.mealSectionRight}>
                  {totalCals > 0 && (
                    <Text style={styles.mealTotalCal}>{Math.round(totalCals)} سعرة</Text>
                  )}
                  <TouchableOpacity
                    style={styles.addMealBtn}
                    onPress={() => {
                      setSelectedMealType(mealType.value);
                      setAddModalVisible(true);
                    }}
                  >
                    <Text style={styles.addMealBtnText}>+ إضافة</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {mealsOfType.map((meal) => (
                <View key={meal.id} style={styles.mealItem}>
                  {meal.foods.map((food, idx) => (
                    <View key={idx} style={styles.foodItem}>
                      <Text style={styles.foodName}>{food.name}</Text>
                      <Text style={styles.foodCal}>{food.calories} سعرة</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal
        visible={addModalVisible}
        animationType="slide"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>إضافة طعام</Text>
            <TouchableOpacity onPress={() => setAddModalVisible(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن طعام..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />

          {/* Selected foods */}
          {selectedFoods.length > 0 && (
            <View style={styles.selectedSection}>
              <Text style={styles.selectedTitle}>المختار ({selectedFoods.length})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {selectedFoods.map(({ food, quantity }) => (
                  <View key={food.id} style={styles.selectedFoodChip}>
                    <Text style={styles.selectedFoodName}>{food.name}</Text>
                    <View style={styles.qtyControl}>
                      <TouchableOpacity
                        onPress={() => updateQuantity(food.id, quantity - 1)}
                      >
                        <Text style={styles.qtyBtn}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyValue}>{quantity}</Text>
                      <TouchableOpacity
                        onPress={() => updateQuantity(food.id, quantity + 1)}
                      >
                        <Text style={styles.qtyBtn}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          <FlatList
            data={filteredFoods}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.foodListItem}
                onPress={() => addFood(item)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodListName}>{item.name}</Text>
                  <Text style={styles.foodListMacros}>
                    ب: {item.protein}g | ك: {item.carbs}g | د: {item.fat}g
                  </Text>
                </View>
                <Text style={styles.foodListCal}>{item.calories}</Text>
              </TouchableOpacity>
            )}
            style={{ flex: 1 }}
          />

          {selectedFoods.length > 0 && (
            <TouchableOpacity style={styles.saveBtn} onPress={saveMeal}>
              <Text style={styles.saveBtnText}>
                حفظ الوجبة (
                {Math.round(
                  selectedFoods.reduce(
                    (sum, f) => sum + (f.food.calories * f.quantity * f.food.serving) / 100,
                    0
                  )
                )}{' '}
                سعرة)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark },
  header: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.black,
    textAlign: 'right',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  calCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  calPercent: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  calStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 14,
  },
  calStat: { alignItems: 'center' },
  calStatValue: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.black,
  },
  calStatLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  macrosCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 14,
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  macroInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 100,
    justifyContent: 'flex-end',
  },
  macroEmoji: { fontSize: 18 },
  macroName: { color: Colors.textSecondary, fontSize: Typography.sm },
  macroProgress: { flex: 1 },
  macroValue: {
    width: 50,
    textAlign: 'left',
    fontWeight: Typography.bold,
    fontSize: Typography.sm,
  },
  mealSection: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.darkCard,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  mealSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  mealSectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mealTypeEmoji: { fontSize: 28 },
  mealTypeName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  mealTypeTime: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
  },
  mealSectionRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  mealTotalCal: {
    color: Colors.primary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  addMealBtn: {
    backgroundColor: Colors.primary + '20',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  addMealBtnText: {
    color: Colors.primary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  mealItem: {
    borderTopWidth: 1,
    borderTopColor: Colors.darkBorder,
    padding: 10,
  },
  foodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  foodName: { color: Colors.textSecondary, fontSize: Typography.sm },
  foodCal: { color: Colors.textMuted, fontSize: Typography.xs },
  modal: {
    flex: 1,
    backgroundColor: Colors.dark,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  modalClose: {
    color: Colors.textSecondary,
    fontSize: Typography.xl,
  },
  searchInput: {
    margin: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  selectedSection: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  selectedTitle: {
    color: Colors.secondary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginBottom: 8,
    textAlign: 'right',
  },
  selectedFoodChip: {
    backgroundColor: Colors.secondary + '20',
    borderRadius: 12,
    padding: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.secondary + '40',
    minWidth: 100,
  },
  selectedFoodName: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    marginBottom: 6,
    textAlign: 'center',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  qtyBtn: {
    color: Colors.secondary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
  },
  qtyValue: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  foodListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
    gap: 10,
  },
  foodListName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    textAlign: 'right',
    marginBottom: 2,
  },
  foodListMacros: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  foodListCal: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    minWidth: 50,
    textAlign: 'left',
  },
  saveBtn: {
    margin: 16,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
});
