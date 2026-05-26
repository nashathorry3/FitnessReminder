import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import {
  calculateBMI,
  getBMICategory,
  calculateTDEE,
  formatArabicDate,
  getTodayDate,
  getWeekDates,
} from '../../utils/calculations';
import storageService from '../../services/storageService';

export default function ProfileScreen() {
  const { state, dispatch } = useApp();
  const { user, todayStats, workoutSessions, gymVisits, settings } = state;
  const [darkMode, setDarkMode] = useState(settings.darkMode);

  const bmi = user ? calculateBMI(user.weight, user.height) : 0;
  const bmiCategory = getBMICategory(bmi);
  const tdee = user ? calculateTDEE(user) : 0;

  const weekDates = getWeekDates();
  const weekWorkouts = workoutSessions.filter((s) =>
    weekDates.includes(s.date) && s.completed
  );
  const weekGymDays = gymVisits.filter((v) => weekDates.includes(v)).length;

  const handleSignOut = () => {
    Alert.alert(
      'إعادة ضبط',
      'هل تريد مسح جميع البيانات وإعادة الضبط؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'نعم',
          style: 'destructive',
          onPress: async () => {
            await storageService.clearAllData();
            Alert.alert('تم', 'تم مسح البيانات. أعد تشغيل التطبيق.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>الملف الشخصي</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>
              {user?.gender === 'female' ? '👩' : '👨'}
            </Text>
            <View style={styles.streakBadge}>
              <Text style={styles.streakText}>🔥 {weekGymDays}</Text>
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'المستخدم'}</Text>
            <Text style={styles.profileDetails}>
              {user?.age} سنة • {user?.weight} كغ • {user?.height} سم
            </Text>
            <Text style={styles.profileGoal}>
              هدف: {user?.goal === 'loseWeight' ? '⬇️ إنقاص الوزن' : user?.goal === 'maintain' ? '⚖️ حفاظ' : '💪 بناء'}
            </Text>
          </View>
        </View>

        {/* BMI Card */}
        <View style={styles.bmiCard}>
          <Text style={styles.cardTitle}>مؤشر كتلة الجسم (BMI)</Text>
          <View style={styles.bmiContent}>
            <View style={styles.bmiValueContainer}>
              <Text style={[styles.bmiValue, { color: bmiCategory.color }]}>
                {bmi}
              </Text>
              <Text style={[styles.bmiCategory, { color: bmiCategory.color }]}>
                {bmiCategory.emoji} {bmiCategory.label}
              </Text>
            </View>
            <View style={styles.bmiScale}>
              {[
                { range: '< 18.5', label: 'نقص', color: Colors.info },
                { range: '18.5 - 25', label: 'طبيعي', color: Colors.success },
                { range: '25 - 30', label: 'زيادة', color: Colors.warning },
                { range: '> 30', label: 'سمنة', color: Colors.danger },
              ].map((item) => (
                <View key={item.range} style={styles.bmiScaleItem}>
                  <View style={[styles.bmiDot, { backgroundColor: item.color }]} />
                  <Text style={styles.bmiRange}>{item.range}</Text>
                  <Text style={[styles.bmiLabel, { color: item.color }]}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>إحصائياتي</Text>
          <View style={styles.statsGrid}>
            {[
              {
                label: 'الاحتياج اليومي',
                value: `${tdee} سعرة`,
                icon: '🔥',
                color: Colors.primary,
              },
              {
                label: 'هدف السعرات',
                value: `${user?.dailyCalorieGoal || 0} سعرة`,
                icon: '🎯',
                color: Colors.secondary,
              },
              {
                label: 'هدف الماء',
                value: `${((user?.dailyWaterGoal || 0) / 1000).toFixed(1)} لتر`,
                icon: '💧',
                color: Colors.info,
              },
              {
                label: 'أيام الرياضة/أسبوع',
                value: `${weekGymDays}/${user?.weeklyGymDays || 5}`,
                icon: '🏋️',
                color: Colors.accent,
              },
            ].map((stat) => (
              <View key={stat.label} style={styles.statItem}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={[styles.statValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Weekly Summary */}
        <View style={styles.weeklyCard}>
          <Text style={styles.cardTitle}>ملخص هذا الأسبوع</Text>
          <View style={styles.weeklyGrid}>
            {[
              {
                icon: '🏋️',
                value: weekWorkouts.length.toString(),
                label: 'تمارين',
                color: Colors.secondary,
              },
              {
                icon: '🏃',
                value: weekGymDays.toString(),
                label: 'أيام صالة',
                color: Colors.primary,
              },
              {
                icon: '⏱️',
                value: `${weekWorkouts.reduce((s, w) => s + w.duration, 0)}د`,
                label: 'وقت التمرين',
                color: Colors.warning,
              },
              {
                icon: '🔥',
                value: weekWorkouts.reduce((s, w) => s + w.caloriesBurned, 0).toString(),
                label: 'سعرة محروقة',
                color: Colors.danger,
              },
            ].map((item) => (
              <View key={item.label} style={styles.weeklyItem}>
                <Text style={styles.weeklyIcon}>{item.icon}</Text>
                <Text style={[styles.weeklyValue, { color: item.color }]}>
                  {item.value}
                </Text>
                <Text style={styles.weeklyLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.cardTitle}>الإعدادات</Text>

          {[
            {
              icon: '🔔',
              label: 'تنبيهات البراد',
              key: 'fridgeAlert',
              value: settings.notifications.fridgeAlert,
            },
            {
              icon: '🏋️',
              label: 'تذكيرات الصالة',
              key: 'gymReminder',
              value: settings.notifications.gymReminder,
            },
            {
              icon: '💧',
              label: 'تذكيرات الماء',
              key: 'waterReminder',
              value: settings.notifications.waterReminder,
            },
            {
              icon: '🍽️',
              label: 'تذكيرات الوجبات',
              key: 'mealReminder',
              value: settings.notifications.mealReminder,
            },
          ].map((setting) => (
            <View key={setting.key} style={styles.settingRow}>
              <Text style={styles.settingIcon}>{setting.icon}</Text>
              <Text style={styles.settingLabel}>{setting.label}</Text>
              <Switch
                value={setting.value}
                trackColor={{
                  false: Colors.darkElevated,
                  true: Colors.primary + '80',
                }}
                thumbColor={setting.value ? Colors.primary : Colors.textSecondary}
              />
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actionsCard}>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionIcon}>📤</Text>
            <Text style={styles.actionLabel}>مشاركة نتائجي</Text>
            <Text style={styles.actionArrow}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionLabel}>تصدير التقارير</Text>
            <Text style={styles.actionArrow}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.dangerAction]}
            onPress={handleSignOut}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
            <Text style={[styles.actionLabel, { color: Colors.danger }]}>
              مسح البيانات
            </Text>
            <Text style={styles.actionArrow}>←</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.version}>
          <Text style={styles.versionText}>FitGuardian v1.0.0</Text>
          <Text style={styles.versionSubtext}>تطبيقك الذكي للياقة البدنية</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: { fontSize: 60 },
  streakBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  streakText: {
    color: '#FFF',
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  profileInfo: { flex: 1 },
  profileName: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.black,
    textAlign: 'right',
    marginBottom: 4,
  },
  profileDetails: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
    marginBottom: 4,
  },
  profileGoal: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
  },
  bmiCard: {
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
    marginBottom: 14,
  },
  bmiContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bmiValueContainer: {
    alignItems: 'center',
  },
  bmiValue: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.black,
  },
  bmiCategory: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginTop: 4,
  },
  bmiScale: {
    flex: 1,
    gap: 6,
  },
  bmiScaleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'flex-end',
  },
  bmiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  bmiRange: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  bmiLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    width: 50,
    textAlign: 'right',
  },
  statsCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statItem: {
    width: '47%',
    backgroundColor: Colors.darkElevated,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 4,
  },
  statIcon: { fontSize: 24 },
  statValue: {
    fontSize: Typography.base,
    fontWeight: Typography.black,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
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
  weeklyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  weeklyItem: { alignItems: 'center', gap: 4 },
  weeklyIcon: { fontSize: 24 },
  weeklyValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.black,
  },
  weeklyLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
  settingsCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
    gap: 12,
  },
  settingIcon: { fontSize: 20 },
  settingLabel: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  actionsCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
    gap: 12,
  },
  dangerAction: {
    borderBottomWidth: 0,
  },
  actionIcon: { fontSize: 22 },
  actionLabel: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    textAlign: 'right',
  },
  actionArrow: {
    color: Colors.textSecondary,
    fontSize: Typography.lg,
  },
  version: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  versionText: {
    color: Colors.textMuted,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  versionSubtext: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    marginTop: 2,
  },
});
