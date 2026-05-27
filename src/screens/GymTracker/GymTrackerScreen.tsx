import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
const Location: any = Platform.OS === 'web' ? {
  requestForegroundPermissionsAsync: async () => ({ status: 'granted' }),
  getCurrentPositionAsync: async () => ({ coords: { latitude: 24.7136, longitude: 46.6753 } }),
  Accuracy: { High: 4 },
} : require('expo-location');
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import { GYM_BENEFITS } from '../../utils/constants';
import { getThisWeekDates } from './gymTrackerUtils';
import notificationService from '../../services/notificationService';
import locationService from '../../services/locationService';
import {
  calculateDistance,
  getTodayDate,
} from '../../utils/calculations';

export default function GymTrackerScreen() {
  const { state, dispatch, checkInGym } = useApp();
  const { user, gymVisits } = state;

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [distanceToGym, setDistanceToGym] = useState<number | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const today = getTodayDate();
  const weekDates = getThisWeekDates();
  const gymDaysThisWeek = gymVisits.filter((v) => weekDates.includes(v)).length;
  const targetDays = user?.weeklyGymDays || 5;
  const isOnTrack = gymDaysThisWeek >= targetDays;
  const todayCheckedIn = gymVisits.includes(today);

  const consecutiveAbsent = getConsecutiveAbsentDays(gymVisits);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (userLocation && user?.gymLocation) {
      const dist = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        user.gymLocation.latitude,
        user.gymLocation.longitude
      );
      setDistanceToGym(Math.round(dist));

      if (dist <= (user?.gymLocation?.radius || 100) && !todayCheckedIn) {
        Alert.alert(
          '🏋️ أنت في الصالة!',
          'هل تريد تسجيل حضورك اليوم؟',
          [
            { text: 'لا', style: 'cancel' },
            {
              text: 'نعم! سجل حضوري',
              onPress: handleCheckIn,
            },
          ]
        );
      }
    }
  }, [userLocation]);

  const getCurrentLocation = async () => {
    const location = await locationService.getCurrentLocation();
    if (location) {
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    }
  };

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    await checkInGym();
    setIsCheckingIn(false);
    Alert.alert(
      '✅ تم التسجيل!',
      'رائع! تم تسجيل حضورك في الصالة اليوم. استمر في الإنجاز! 💪'
    );
  };

  const setGymLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('خطأ', 'نحتاج إذن الموقع لتحديد مكان الصالة');
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const address = await locationService.reverseGeocode(
      location.coords.latitude,
      location.coords.longitude
    );

    const gymLocation = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      radius: 100,
      name: address,
    };

    if (user) {
      const updated = { ...user, gymLocation };
      dispatch({ type: 'SET_USER', payload: updated });
      Alert.alert('✅ تم!', `تم تحديد موقع الصالة:\n${address}`);
    }
  };

  const sendGymReminder = async () => {
    await notificationService.sendGymReminderNotification(
      consecutiveAbsent,
      user?.gymLocation?.name || 'الصالة'
    );
    Alert.alert('📤 تم الإرسال', 'تم إرسال تذكير الصالة');
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>متابعة الصالة 🏋️</Text>
          <Text style={styles.subtitle}>تتبع التزامك الرياضي</Text>
        </View>

        {/* Weekly Progress */}
        <View style={styles.weeklyCard}>
          <View style={styles.weeklyHeader}>
            <Text style={styles.weeklyTitle}>هذا الأسبوع</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: isOnTrack ? Colors.success + '20' : Colors.warning + '20' },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: isOnTrack ? Colors.success : Colors.warning },
                ]}
              >
                {isOnTrack ? '✅ على المسار' : '⚠️ تأخرت'}
              </Text>
            </View>
          </View>

          <View style={styles.weekDays}>
            {weekDates.map((date, index) => {
              const dayNames = ['أ', 'ا', 'ث', 'أ', 'خ', 'ج', 'س'];
              const visited = gymVisits.includes(date);
              const isToday = date === today;

              return (
                <View key={date} style={styles.dayColumn}>
                  <Text style={styles.dayName}>{dayNames[index]}</Text>
                  <View
                    style={[
                      styles.dayCircle,
                      visited && styles.dayCircleVisited,
                      isToday && styles.dayCircleToday,
                    ]}
                  >
                    <Text style={styles.dayCircleText}>
                      {visited ? '✓' : isToday ? '•' : new Date(date).getDate()}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.weekStats}>
            <View style={styles.weekStat}>
              <Text style={[styles.weekStatVal, { color: Colors.secondary }]}>
                {gymDaysThisWeek}
              </Text>
              <Text style={styles.weekStatLabel}>حضرت</Text>
            </View>
            <View style={styles.weekStat}>
              <Text style={[styles.weekStatVal, { color: Colors.warning }]}>
                {targetDays - gymDaysThisWeek > 0
                  ? targetDays - gymDaysThisWeek
                  : 0}
              </Text>
              <Text style={styles.weekStatLabel}>متبقي</Text>
            </View>
            <View style={styles.weekStat}>
              <Text style={[styles.weekStatVal, { color: Colors.primary }]}>
                {targetDays}
              </Text>
              <Text style={styles.weekStatLabel}>الهدف</Text>
            </View>
          </View>
        </View>

        {/* Today's Check-in */}
        <View style={styles.checkInCard}>
          {todayCheckedIn ? (
            <View style={styles.checkedIn}>
              <Text style={styles.checkedInEmoji}>✅</Text>
              <Text style={styles.checkedInText}>سجلت حضورك اليوم!</Text>
              <Text style={styles.checkedInSubtext}>رائع، استمر في الإنجاز 💪</Text>
            </View>
          ) : (
            <>
              {user?.gymLocation && distanceToGym !== null && (
                <View style={styles.distanceInfo}>
                  <Text style={styles.distanceLabel}>المسافة لصالتك:</Text>
                  <Text
                    style={[
                      styles.distanceValue,
                      {
                        color:
                          distanceToGym <= 100
                            ? Colors.success
                            : Colors.textPrimary,
                      },
                    ]}
                  >
                    {distanceToGym < 1000
                      ? `${distanceToGym} متر`
                      : `${(distanceToGym / 1000).toFixed(1)} كم`}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.checkInBtn,
                  isCheckingIn && styles.checkInBtnDisabled,
                ]}
                onPress={handleCheckIn}
                disabled={isCheckingIn}
              >
                <Text style={styles.checkInBtnText}>
                  {isCheckingIn ? 'جاري التسجيل...' : '🏋️ سجل حضورك اليوم'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Gym Location */}
        <View style={styles.locationCard}>
          <Text style={styles.cardTitle}>موقع الصالة</Text>
          {user?.gymLocation ? (
            <View style={styles.locationInfo}>
              <Text style={styles.locationName}>
                📍 {user.gymLocation.name}
              </Text>
              <Text style={styles.locationCoords}>
                نطاق التسجيل: {user.gymLocation.radius} متر
              </Text>
            </View>
          ) : (
            <Text style={styles.noLocation}>
              لم يتم تحديد موقع الصالة بعد
            </Text>
          )}
          <TouchableOpacity
            style={styles.setLocationBtn}
            onPress={setGymLocation}
          >
            <Text style={styles.setLocationBtnText}>
              📍 {user?.gymLocation ? 'تحديث الموقع' : 'تحديد موقع الصالة'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Absence Warning */}
        {consecutiveAbsent >= 2 && (
          <View style={styles.absenceCard}>
            <Text style={styles.absenceTitle}>
              ⚠️ مضت {consecutiveAbsent} أيام بدون تمرين!
            </Text>
            <Text style={styles.absenceSubtitle}>
              جسمك يحتاج للحركة. لا تؤجل!
            </Text>
            <TouchableOpacity
              style={styles.reminderBtn}
              onPress={sendGymReminder}
            >
              <Text style={styles.reminderBtnText}>📤 أرسل لي تذكيراً</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Gym Benefits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>فوائد الرياضة المنتظمة</Text>
          {GYM_BENEFITS.map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>{benefit.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDesc}>{benefit.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Monthly Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إحصائيات الشهر</Text>
          <View style={styles.monthStats}>
            {[
              {
                label: 'زيارات الشهر',
                value: getMonthVisits(gymVisits),
                icon: '📅',
                color: Colors.secondary,
              },
              {
                label: 'أطول سلسلة',
                value: getLongestStreak(gymVisits),
                icon: '🔥',
                color: Colors.primary,
              },
              {
                label: 'سعرات محروقة',
                value: `${getMonthVisits(gymVisits) * 350}+`,
                icon: '🔥',
                color: Colors.warning,
              },
            ].map((stat) => (
              <View key={stat.label} style={styles.monthStat}>
                <Text style={styles.monthStatIcon}>{stat.icon}</Text>
                <Text style={[styles.monthStatValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text style={styles.monthStatLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function getConsecutiveAbsentDays(gymVisits: string[]): number {
  const today = new Date();
  let days = 0;
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    if (!gymVisits.includes(dateStr)) days++;
    else break;
  }
  return days;
}

function getMonthVisits(gymVisits: string[]): number {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split('T')[0];
  return gymVisits.filter((v) => v >= monthStart).length;
}

function getLongestStreak(gymVisits: string[]): number {
  if (gymVisits.length === 0) return 0;
  const sorted = [...gymVisits].sort();
  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diffDays =
      (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
  }
  return maxStreak;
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
  weeklyCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weeklyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  dayColumn: { alignItems: 'center', gap: 6 },
  dayName: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.darkElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.darkBorder,
  },
  dayCircleVisited: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  dayCircleToday: {
    borderColor: Colors.primary,
  },
  dayCircleText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  weekStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: Colors.darkBorder,
    paddingTop: 14,
  },
  weekStat: { alignItems: 'center' },
  weekStatVal: {
    fontSize: Typography.xl,
    fontWeight: Typography.black,
  },
  weekStatLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
  },
  checkInCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    alignItems: 'center',
  },
  checkedIn: { alignItems: 'center' },
  checkedInEmoji: { fontSize: 50, marginBottom: 10 },
  checkedInText: {
    color: Colors.success,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: 4,
  },
  checkedInSubtext: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
  },
  distanceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 14,
    padding: 12,
    backgroundColor: Colors.darkElevated,
    borderRadius: 12,
  },
  distanceLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
  },
  distanceValue: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  checkInBtn: {
    width: '100%',
    backgroundColor: Colors.secondary,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  checkInBtnDisabled: { opacity: 0.5 },
  checkInBtnText: {
    color: '#000',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
  locationCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 12,
  },
  locationInfo: { marginBottom: 12 },
  locationName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    textAlign: 'right',
    marginBottom: 4,
  },
  locationCoords: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  noLocation: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'center',
    marginBottom: 12,
  },
  setLocationBtn: {
    backgroundColor: Colors.primary + '20',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  setLocationBtnText: {
    color: Colors.primary,
    fontWeight: Typography.semibold,
    fontSize: Typography.sm,
  },
  absenceCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.danger + '15',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.danger + '30',
  },
  absenceTitle: {
    color: Colors.danger,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 4,
  },
  absenceSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
    marginBottom: 14,
  },
  reminderBtn: {
    backgroundColor: Colors.danger + '30',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.danger + '50',
  },
  reminderBtnText: {
    color: Colors.danger,
    fontWeight: Typography.semibold,
    fontSize: Typography.sm,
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
  benefitItem: {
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
  benefitIcon: { fontSize: 28 },
  benefitTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 2,
  },
  benefitDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  monthStats: {
    flexDirection: 'row',
    gap: 10,
  },
  monthStat: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 4,
  },
  monthStatIcon: { fontSize: 22 },
  monthStatValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.black,
  },
  monthStatLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
});
