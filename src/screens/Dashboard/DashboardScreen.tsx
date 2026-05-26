import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import StatsCard from '../../components/common/StatsCard';
import CircularProgress from '../../components/common/CircularProgress';
import FridgeAlertModal from '../../components/common/FridgeAlertModal';
import GymReminderModal from '../../components/common/GymReminderModal';
import {
  formatArabicDate,
  getTodayDate,
  getProgressPercentage,
} from '../../utils/calculations';

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { state, refreshTodayData, checkInGym } = useApp();
  const { user, todayStats, todayMeals, todayWater, gymVisits } = state;

  const [refreshing, setRefreshing] = useState(false);
  const [fridgeModalVisible, setFridgeModalVisible] = useState(false);
  const [gymModalVisible, setGymModalVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const today = getTodayDate();
  const calGoal = user?.dailyCalorieGoal || 2000;
  const waterGoal = user?.dailyWaterGoal || 2500;

  const calProgress = getProgressPercentage(todayStats.caloriesConsumed, calGoal);
  const waterProgress = getProgressPercentage(todayStats.waterIntake, waterGoal);
  const workoutProgress = getProgressPercentage(todayStats.workoutMinutes, 45);

  // Calculate gym days this week
  const weekDays = getThisWeekDates();
  const gymDaysThisWeek = gymVisits.filter((v) => weekDays.includes(v)).length;
  const daysAbsent = getDaysAbsentFromGym(gymVisits);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Check gym absence after 2s delay
    const timer = setTimeout(() => {
      if (daysAbsent >= 2 && user?.weeklyGymDays && user.weeklyGymDays > 0) {
        setGymModalVisible(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshTodayData();
    setRefreshing(false);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'مساء الخير';
    return 'مساء النور';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View>
            <Text style={styles.greeting}>{greeting()} 👋</Text>
            <Text style={styles.userName}>{user?.name || 'المستخدم'}</Text>
            <Text style={styles.date}>{formatArabicDate(today)}</Text>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.notifIcon}>👤</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Calories Main Card */}
        <Animated.View
          style={[styles.mainCard, { opacity: fadeAnim }]}
        >
          <View style={styles.mainCardContent}>
            <CircularProgress
              size={130}
              progress={calProgress}
              strokeWidth={10}
              gradientColors={[Colors.primary, Colors.accent]}
            >
              <View style={styles.circleCenter}>
                <Text style={styles.circleValue}>{todayStats.caloriesConsumed}</Text>
                <Text style={styles.circleLabel}>سعرة</Text>
              </View>
            </CircularProgress>

            <View style={styles.mainCardStats}>
              <View style={styles.mainStat}>
                <Text style={styles.mainStatValue}>{calGoal}</Text>
                <Text style={styles.mainStatLabel}>🎯 الهدف</Text>
              </View>
              <View style={styles.mainStatDivider} />
              <View style={styles.mainStat}>
                <Text style={styles.mainStatValue}>{todayStats.caloriesBurned}</Text>
                <Text style={styles.mainStatLabel}>🔥 محروق</Text>
              </View>
              <View style={styles.mainStatDivider} />
              <View style={styles.mainStat}>
                <Text
                  style={[
                    styles.mainStatValue,
                    {
                      color:
                        calGoal - todayStats.caloriesConsumed < 0
                          ? Colors.danger
                          : Colors.success,
                    },
                  ]}
                >
                  {Math.abs(calGoal - todayStats.caloriesConsumed)}
                </Text>
                <Text style={styles.mainStatLabel}>
                  {calGoal - todayStats.caloriesConsumed < 0 ? '⚠️ زائد' : '✅ متبقي'}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.mainCardProgress}>{calProgress}% من الهدف اليومي</Text>
        </Animated.View>

        {/* Quick Stats Row */}
        <View style={styles.statsGrid}>
          <StatsCard
            title="الماء"
            value={`${(todayStats.waterIntake / 1000).toFixed(1)}L`}
            subtitle={`من ${(waterGoal / 1000).toFixed(1)}L`}
            icon="💧"
            color={Colors.info}
            progress={waterProgress}
            onPress={() => navigation.navigate('Water')}
          />
          <StatsCard
            title="التمارين"
            value={`${todayStats.workoutMinutes}د`}
            subtitle="من 45 دقيقة"
            icon="⏱️"
            color={Colors.secondary}
            progress={workoutProgress}
            onPress={() => navigation.navigate('Workout')}
          />
        </View>

        <View style={styles.statsGrid}>
          <StatsCard
            title="الخطوات"
            value={todayStats.steps.toLocaleString('ar')}
            subtitle="من 10,000 خطوة"
            icon="👟"
            color={Colors.accent}
            progress={getProgressPercentage(todayStats.steps, 10000)}
            onPress={() => {}}
          />
          <StatsCard
            title="الصالة"
            value={`${gymDaysThisWeek}/${user?.weeklyGymDays || 5}`}
            subtitle="أيام هذا الأسبوع"
            icon="🏋️"
            color={gymDaysThisWeek >= (user?.weeklyGymDays || 5) ? Colors.success : Colors.warning}
            progress={getProgressPercentage(gymDaysThisWeek, user?.weeklyGymDays || 5)}
            onPress={() => navigation.navigate('GymTracker')}
          />
        </View>

        {/* Macros */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المغذيات اليوم</Text>
          <View style={styles.macrosRow}>
            {getMacroData(todayMeals).map((macro) => (
              <View key={macro.name} style={styles.macroCard}>
                <Text style={styles.macroEmoji}>{macro.emoji}</Text>
                <Text style={[styles.macroValue, { color: macro.color }]}>
                  {macro.value}g
                </Text>
                <Text style={styles.macroName}>{macro.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Gym Absence Warning */}
        {daysAbsent >= 2 && (
          <TouchableOpacity
            style={styles.warningBanner}
            onPress={() => setGymModalVisible(true)}
          >
            <Text style={styles.warningIcon}>⚠️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.warningTitle}>
                مضت {daysAbsent} أيام بدون صالة!
              </Text>
              <Text style={styles.warningSubtitle}>
                اضغط للتذكير بفوائد الرياضة
              </Text>
            </View>
            <Text style={styles.warningArrow}>←</Text>
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
          <View style={styles.quickActionsGrid}>
            {[
              { icon: '🍽️', label: 'أضف وجبة', screen: 'Nutrition' },
              { icon: '💧', label: 'سجل ماء', action: () => navigation.navigate('Water') },
              { icon: '🏋️', label: 'سجل تمرين', screen: 'Workout' },
              { icon: '🤖', label: 'اسأل المدرب', screen: 'AICoach' },
              { icon: '🚨', label: 'تنبيه براد', action: () => setFridgeModalVisible(true) },
              { icon: '📊', label: 'التقارير', screen: 'Profile' },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.quickAction}
                onPress={() =>
                  action.action
                    ? action.action()
                    : navigation.navigate(action.screen!)
                }
              >
                <Text style={styles.quickActionIcon}>{action.icon}</Text>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Meals Preview */}
        {todayMeals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>وجبات اليوم</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Nutrition')}>
                <Text style={styles.seeAll}>عرض الكل</Text>
              </TouchableOpacity>
            </View>
            {todayMeals.slice(0, 3).map((meal) => (
              <View key={meal.id} style={styles.mealPreview}>
                <Text style={styles.mealTypeEmoji}>
                  {getMealTypeEmoji(meal.mealType)}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mealTypeName}>
                    {getMealTypeName(meal.mealType)}
                  </Text>
                  <Text style={styles.mealTime}>{meal.time}</Text>
                </View>
                <Text style={styles.mealCal}>{meal.totalCalories} سعرة</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <FridgeAlertModal
        visible={fridgeModalVisible}
        onClose={() => setFridgeModalVisible(false)}
        caloriesConsumed={todayStats.caloriesConsumed}
        dailyGoal={calGoal}
        onLogFood={() => {
          setFridgeModalVisible(false);
          navigation.navigate('Nutrition');
        }}
      />

      <GymReminderModal
        visible={gymModalVisible}
        onClose={() => setGymModalVisible(false)}
        daysAbsent={daysAbsent}
        gymName={user?.gymLocation?.name || 'الصالة الرياضية'}
        onGoNow={async () => {
          setGymModalVisible(false);
          await checkInGym();
        }}
        onSchedule={() => {
          setGymModalVisible(false);
          navigation.navigate('GymTracker');
        }}
      />
    </View>
  );
}

function getMacroData(meals: any[]) {
  const totals = meals.reduce(
    (acc, m) => ({
      protein: acc.protein + (m.totalProtein || 0),
      carbs: acc.carbs + (m.totalCarbs || 0),
      fat: acc.fat + (m.totalFat || 0),
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );

  return [
    { name: 'بروتين', emoji: '🥩', value: Math.round(totals.protein), color: Colors.primary },
    { name: 'كارب', emoji: '🍞', value: Math.round(totals.carbs), color: Colors.warning },
    { name: 'دهون', emoji: '🥑', value: Math.round(totals.fat), color: Colors.info },
  ];
}

function getMealTypeEmoji(type: string) {
  const map: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snack: '🍎',
  };
  return map[type] || '🍽️';
}

function getMealTypeName(type: string) {
  const map: Record<string, string> = {
    breakfast: 'الإفطار',
    lunch: 'الغداء',
    dinner: 'العشاء',
    snack: 'وجبة خفيفة',
  };
  return map[type] || type;
}

function getThisWeekDates(): string[] {
  const dates = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

function getDaysAbsentFromGym(gymVisits: string[]): number {
  const today = new Date();
  let days = 0;
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    if (!gymVisits.includes(dateStr)) {
      days++;
    } else {
      break;
    }
  }
  return days;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 20,
  },
  greeting: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  userName: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.black,
    textAlign: 'right',
  },
  date: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'right',
    marginTop: 2,
  },
  notifBtn: {
    backgroundColor: Colors.darkCard,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  notifIcon: { fontSize: 20 },
  mainCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  mainCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  circleCenter: {
    alignItems: 'center',
  },
  circleValue: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.black,
  },
  circleLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  mainCardStats: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  mainStat: { alignItems: 'center' },
  mainStatValue: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.black,
  },
  mainStatLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  mainStatDivider: {
    width: 1,
    backgroundColor: Colors.darkBorder,
  },
  mainCardProgress: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
    marginTop: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 12,
  },
  seeAll: {
    color: Colors.primary,
    fontSize: Typography.sm,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: 10,
  },
  macroCard: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  macroEmoji: { fontSize: 22, marginBottom: 4 },
  macroValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.black,
    marginBottom: 2,
  },
  macroName: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.warning + '40',
    gap: 10,
  },
  warningIcon: { fontSize: 24 },
  warningTitle: {
    color: Colors.warning,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    textAlign: 'right',
  },
  warningSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  warningArrow: {
    color: Colors.warning,
    fontSize: Typography.lg,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickAction: {
    width: '30%',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 6,
  },
  quickActionIcon: { fontSize: 26 },
  quickActionLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
  mealPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 12,
  },
  mealTypeEmoji: { fontSize: 24 },
  mealTypeName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
  },
  mealTime: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  mealCal: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
});
