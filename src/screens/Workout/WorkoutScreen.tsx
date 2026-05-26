import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import { WorkoutSession, WorkoutType, Exercise } from '../../types';
import { WORKOUT_PLANS } from '../../utils/constants';
import { getTodayDate, getCaloriesBurnedByExercise, MET_VALUES } from '../../utils/calculations';

export default function WorkoutScreen() {
  const { state, addWorkoutSession } = useApp();
  const { user, workoutSessions, todayStats } = state;

  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);

  const today = getTodayDate();
  const todayWorkouts = workoutSessions.filter((s) => s.date === today && s.completed);

  const quickWorkouts: Array<{ type: WorkoutType; label: string; emoji: string; duration: number; met: number }> = [
    { type: 'running', label: 'جري', emoji: '🏃', duration: 30, met: MET_VALUES.running },
    { type: 'cycling', label: 'دراجة', emoji: '🚴', duration: 30, met: MET_VALUES.cycling },
    { type: 'strength', label: 'وزن', emoji: '🏋️', duration: 45, met: MET_VALUES.strength },
    { type: 'hiit', label: 'هايت', emoji: '⚡', duration: 20, met: MET_VALUES.hiit },
    { type: 'yoga', label: 'يوغا', emoji: '🧘', duration: 30, met: MET_VALUES.yoga },
    { type: 'swimming', label: 'سباحة', emoji: '🏊', duration: 30, met: MET_VALUES.swimming },
  ];

  const logQuickWorkout = async (workout: typeof quickWorkouts[0]) => {
    const weight = user?.weight || 75;
    const calories = getCaloriesBurnedByExercise(workout.met, weight, workout.duration);

    const session: WorkoutSession = {
      id: Date.now().toString(),
      date: today,
      type: workout.type,
      duration: workout.duration,
      caloriesBurned: calories,
      exercises: [],
      completed: true,
    };

    await addWorkoutSession(session);
    Alert.alert(
      '✅ تمرين مسجل!',
      `${workout.label} - ${workout.duration} دقيقة\nسعرات محروقة: ${calories}`
    );
  };

  const startPlanWorkout = (planId: string, dayNumber: number) => {
    const plan = WORKOUT_PLANS.find((p) => p.id === planId);
    if (!plan) return;

    const day = plan.days.find((d) => d.dayNumber === dayNumber);
    if (!day || day.isRestDay) {
      Alert.alert('يوم راحة! 😴', 'هذا يوم راحة. استرخِ وأعد شحن طاقتك!');
      return;
    }

    const session: WorkoutSession = {
      id: Date.now().toString(),
      date: today,
      type: 'strength',
      duration: 0,
      caloriesBurned: 0,
      exercises: day.exercises.map((e, i) => ({
        id: i.toString(),
        name: e.name,
        sets: e.sets,
        reps: parseInt(e.reps) || 10,
        muscleGroup: e.muscleGroup,
        completed: false,
      })),
      completed: false,
    };

    setActiveWorkout(session);
    setWorkoutStartTime(new Date());
  };

  const completeExercise = (exerciseId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((e) =>
        e.id === exerciseId ? { ...e, completed: true } : e
      ),
    });
  };

  const finishWorkout = async () => {
    if (!activeWorkout || !workoutStartTime) return;

    const duration = Math.round(
      (new Date().getTime() - workoutStartTime.getTime()) / 60000
    );
    const weight = user?.weight || 75;
    const calories = getCaloriesBurnedByExercise(MET_VALUES.strength, weight, duration);

    const completed = {
      ...activeWorkout,
      duration,
      caloriesBurned: calories,
      completed: true,
    };

    await addWorkoutSession(completed);
    setActiveWorkout(null);
    setWorkoutStartTime(null);

    Alert.alert(
      '🏆 تمرين مكتمل!',
      `مدة التمرين: ${duration} دقيقة\nسعرات محروقة: ${calories}`
    );
  };

  if (activeWorkout) {
    const completedCount = activeWorkout.exercises.filter((e) => e.completed).length;
    const totalExercises = activeWorkout.exercises.length;
    const progress = Math.round((completedCount / totalExercises) * 100);
    const elapsed = workoutStartTime
      ? Math.round((new Date().getTime() - workoutStartTime.getTime()) / 60000)
      : 0;

    return (
      <View style={styles.container}>
        <View style={styles.activeWorkoutHeader}>
          <TouchableOpacity
            style={styles.endWorkoutBtn}
            onPress={() => {
              Alert.alert('إنهاء التمرين؟', '', [
                { text: 'لا', style: 'cancel' },
                { text: 'نعم', onPress: finishWorkout },
              ]);
            }}
          >
            <Text style={styles.endWorkoutText}>✓ إنهاء</Text>
          </TouchableOpacity>
          <Text style={styles.activeWorkoutTitle}>التمرين جارٍ...</Text>
          <Text style={styles.workoutTimer}>⏱️ {elapsed}د</Text>
        </View>

        <View style={styles.workoutProgress}>
          <Text style={styles.workoutProgressText}>
            {completedCount} / {totalExercises} تمارين
          </Text>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <ScrollView style={styles.exerciseList}>
          {activeWorkout.exercises.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              style={[
                styles.exerciseCard,
                exercise.completed && styles.exerciseCardDone,
              ]}
              onPress={() => !exercise.completed && completeExercise(exercise.id)}
            >
              <View style={styles.exerciseCheck}>
                {exercise.completed ? (
                  <Text style={styles.exerciseCheckDone}>✓</Text>
                ) : (
                  <View style={styles.exerciseCheckEmpty} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.exerciseName,
                    exercise.completed && styles.exerciseNameDone,
                  ]}
                >
                  {exercise.name}
                </Text>
                <Text style={styles.exerciseDetails}>
                  {exercise.sets} سيت × {exercise.reps} تكرار •{' '}
                  {exercise.muscleGroup}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>التمارين 🏋️</Text>
          <Text style={styles.subtitle}>خطط وتمارين مخصصة</Text>
        </View>

        {/* Today Summary */}
        <View style={styles.todaySummary}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryVal, { color: Colors.secondary }]}>
              {todayWorkouts.length}
            </Text>
            <Text style={styles.summaryLabel}>تمارين</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryVal, { color: Colors.primary }]}>
              {todayStats.workoutMinutes}
            </Text>
            <Text style={styles.summaryLabel}>دقيقة</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryVal, { color: Colors.warning }]}>
              {todayStats.caloriesBurned}
            </Text>
            <Text style={styles.summaryLabel}>سعرة محروقة</Text>
          </View>
        </View>

        {/* Quick Log */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>تسجيل سريع</Text>
          <View style={styles.quickGrid}>
            {quickWorkouts.map((workout) => (
              <TouchableOpacity
                key={workout.type}
                style={styles.quickCard}
                onPress={() => logQuickWorkout(workout)}
              >
                <Text style={styles.quickEmoji}>{workout.emoji}</Text>
                <Text style={styles.quickLabel}>{workout.label}</Text>
                <Text style={styles.quickDuration}>{workout.duration}د</Text>
                <Text style={styles.quickCal}>
                  ~
                  {getCaloriesBurnedByExercise(
                    workout.met,
                    user?.weight || 75,
                    workout.duration
                  )}{' '}
                  سعرة
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Workout Plans */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>خطط التمارين</Text>
          {WORKOUT_PLANS.map((plan) => (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planHeader}>
                <View>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planMeta}>
                    {plan.daysPerWeek} أيام/أسبوع • {plan.duration} أسابيع •{' '}
                    {plan.level === 'beginner'
                      ? 'مبتدئ'
                      : plan.level === 'intermediate'
                      ? 'متوسط'
                      : 'متقدم'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.levelBadge,
                    { backgroundColor: getLevelColor(plan.level) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.levelText,
                      { color: getLevelColor(plan.level) },
                    ]}
                  >
                    {plan.level === 'beginner'
                      ? 'مبتدئ'
                      : plan.level === 'intermediate'
                      ? 'متوسط'
                      : 'متقدم'}
                  </Text>
                </View>
              </View>

              <Text style={styles.planDesc}>{plan.description}</Text>

              <View style={styles.planDays}>
                {plan.days.map((day) => (
                  <TouchableOpacity
                    key={day.dayNumber}
                    style={[
                      styles.planDay,
                      day.isRestDay && styles.planDayRest,
                    ]}
                    onPress={() => startPlanWorkout(plan.id, day.dayNumber)}
                  >
                    <Text style={styles.planDayNum}>{day.dayNumber}</Text>
                    <Text style={styles.planDayName} numberOfLines={1}>
                      {day.isRestDay ? 'راحة' : day.focus}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Recent Sessions */}
        {workoutSessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>آخر التمارين</Text>
            {workoutSessions
              .slice(-5)
              .reverse()
              .map((session) => (
                <View key={session.id} style={styles.sessionItem}>
                  <Text style={styles.sessionEmoji}>
                    {getWorkoutEmoji(session.type)}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sessionType}>
                      {getWorkoutLabel(session.type)}
                    </Text>
                    <Text style={styles.sessionDate}>{session.date}</Text>
                  </View>
                  <View style={styles.sessionStats}>
                    <Text style={styles.sessionDuration}>{session.duration}د</Text>
                    <Text style={styles.sessionCal}>{session.caloriesBurned} 🔥</Text>
                  </View>
                </View>
              ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function getLevelColor(level: string) {
  if (level === 'beginner') return Colors.success;
  if (level === 'intermediate') return Colors.warning;
  return Colors.danger;
}

function getWorkoutEmoji(type: WorkoutType) {
  const map: Record<WorkoutType, string> = {
    cardio: '❤️',
    strength: '🏋️',
    hiit: '⚡',
    yoga: '🧘',
    swimming: '🏊',
    cycling: '🚴',
    running: '🏃',
    other: '🏃',
  };
  return map[type] || '🏃';
}

function getWorkoutLabel(type: WorkoutType) {
  const map: Record<WorkoutType, string> = {
    cardio: 'كارديو',
    strength: 'وزن',
    hiit: 'هايت',
    yoga: 'يوغا',
    swimming: 'سباحة',
    cycling: 'دراجة',
    running: 'جري',
    other: 'أخرى',
  };
  return map[type] || type;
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
  todaySummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  summaryItem: { alignItems: 'center' },
  summaryVal: {
    fontSize: Typography.xl,
    fontWeight: Typography.black,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.darkBorder,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickCard: {
    width: '31%',
    backgroundColor: Colors.darkCard,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 4,
  },
  quickEmoji: { fontSize: 28 },
  quickLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  quickDuration: {
    color: Colors.primary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  quickCal: {
    color: Colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: Colors.darkCard,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  planName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 4,
  },
  planMeta: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  levelBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  levelText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  planDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
    marginBottom: 12,
  },
  planDays: {
    flexDirection: 'row',
    gap: 8,
  },
  planDay: {
    flex: 1,
    backgroundColor: Colors.darkElevated,
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  planDayRest: {
    borderColor: Colors.textMuted,
    opacity: 0.6,
  },
  planDayNum: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.black,
  },
  planDayName: {
    color: Colors.textSecondary,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 2,
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 12,
  },
  sessionEmoji: { fontSize: 24 },
  sessionType: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 2,
  },
  sessionDate: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  sessionStats: { alignItems: 'flex-end' },
  sessionDuration: {
    color: Colors.secondary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  sessionCal: {
    color: Colors.primary,
    fontSize: Typography.xs,
  },
  activeWorkoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
  },
  activeWorkoutTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  workoutTimer: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  endWorkoutBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  endWorkoutText: {
    color: '#000',
    fontWeight: Typography.bold,
    fontSize: Typography.sm,
  },
  workoutProgress: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
  },
  workoutProgressText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
    marginBottom: 8,
  },
  progressBg: {
    height: 6,
    backgroundColor: Colors.darkElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: Colors.secondary,
    borderRadius: 3,
  },
  exerciseList: { flex: 1, padding: 16 },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    gap: 14,
  },
  exerciseCardDone: {
    borderColor: Colors.success,
    backgroundColor: Colors.success + '10',
    opacity: 0.7,
  },
  exerciseCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseCheckDone: {
    color: Colors.success,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
  },
  exerciseCheckEmpty: {},
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 4,
  },
  exerciseNameDone: {
    color: Colors.success,
    textDecorationLine: 'line-through',
  },
  exerciseDetails: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
});
