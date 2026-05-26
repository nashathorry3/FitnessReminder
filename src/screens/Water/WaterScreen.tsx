import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import CircularProgress from '../../components/common/CircularProgress';
import { formatWater, getProgressPercentage } from '../../utils/calculations';

export default function WaterScreen() {
  const { state, addWaterEntry } = useApp();
  const { user, todayStats, todayWater } = state;

  const [addingAmount, setAddingAmount] = useState<number | null>(null);
  const bounceAnim = useRef(new Animated.Value(1)).current;

  const waterGoal = user?.dailyWaterGoal || 2500;
  const progress = getProgressPercentage(todayStats.waterIntake, waterGoal);

  const quickAmounts = [150, 250, 350, 500];

  const handleAddWater = async (amount: number) => {
    setAddingAmount(amount);

    Animated.sequence([
      Animated.spring(bounceAnim, {
        toValue: 0.9,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1.05,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    await addWaterEntry(amount);
    setAddingAmount(null);
  };

  const getWaterMessage = () => {
    if (progress >= 100) return { msg: 'رائع! حققت هدف الماء اليوم! 🎉', color: Colors.success };
    if (progress >= 75) return { msg: 'ممتاز! أنت قريب من هدفك 💧', color: Colors.secondary };
    if (progress >= 50) return { msg: 'جيد! استمر في الشرب 💦', color: Colors.info };
    if (progress >= 25) return { msg: 'ابدأ بشرب المزيد من الماء 🌊', color: Colors.warning };
    return { msg: 'لم تشرب كافياً اليوم! احرص على الترطيب 🫧', color: Colors.danger };
  };

  const waterMsg = getWaterMessage();

  const getWaterAdvice = () => {
    const remaining = waterGoal - todayStats.waterIntake;
    const cups = Math.ceil(remaining / 250);
    return `تحتاج ${cups} كوب (${formatWater(Math.max(0, remaining))}) للوصول لهدفك`;
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>الماء 💧</Text>
          <Text style={styles.subtitle}>ترطيب يومي</Text>
        </View>

        {/* Main Water Circle */}
        <View style={styles.mainSection}>
          <Animated.View style={{ transform: [{ scale: bounceAnim }] }}>
            <CircularProgress
              size={220}
              progress={progress}
              strokeWidth={16}
              gradientColors={[Colors.info, Colors.secondary]}
              backgroundColor={Colors.darkElevated}
            >
              <View style={styles.circleContent}>
                <Text style={styles.waterEmoji}>💧</Text>
                <Text style={styles.waterAmount}>
                  {formatWater(todayStats.waterIntake)}
                </Text>
                <Text style={styles.waterGoal}>
                  من {formatWater(waterGoal)}
                </Text>
                <Text style={[styles.waterPercent, { color: Colors.info }]}>
                  {progress}%
                </Text>
              </View>
            </CircularProgress>
          </Animated.View>

          {/* Status Message */}
          <View style={[styles.statusCard, { borderColor: waterMsg.color + '40' }]}>
            <Text style={[styles.statusText, { color: waterMsg.color }]}>
              {waterMsg.msg}
            </Text>
            <Text style={styles.adviceText}>{getWaterAdvice()}</Text>
          </View>
        </View>

        {/* Quick Add Buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إضافة سريعة</Text>
          <View style={styles.quickBtns}>
            {quickAmounts.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[
                  styles.quickBtn,
                  addingAmount === amount && styles.quickBtnActive,
                ]}
                onPress={() => handleAddWater(amount)}
              >
                <Text style={styles.quickBtnEmoji}>
                  {amount <= 200 ? '🥤' : amount <= 350 ? '🧃' : '🍶'}
                </Text>
                <Text style={styles.quickBtnAmount}>{amount} مل</Text>
                <Text style={styles.quickBtnCalc}>
                  {amount < 1000 ? `${amount / 250} كوب` : `${amount / 1000}L`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Daily Log */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            سجل اليوم ({todayWater.length} مرة)
          </Text>

          {todayWater.length === 0 ? (
            <View style={styles.emptyLog}>
              <Text style={styles.emptyEmoji}>💧</Text>
              <Text style={styles.emptyText}>لم تسجل شرب الماء بعد اليوم</Text>
            </View>
          ) : (
            todayWater.slice().reverse().map((entry) => (
              <View key={entry.id} style={styles.logItem}>
                <Text style={styles.logEmoji}>💧</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.logAmount}>{formatWater(entry.amount)}</Text>
                  <Text style={styles.logTime}>{entry.time}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Water Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نصائح للترطيب</Text>
          {[
            {
              icon: '🌅',
              tip: 'اشرب كوب ماء فور الاستيقاظ',
              desc: 'يساعد على تنشيط الجهاز الهضمي',
            },
            {
              icon: '🍽️',
              tip: 'اشرب كوب قبل كل وجبة',
              desc: 'يقلل الشهية ويحسن الهضم',
            },
            {
              icon: '🏋️',
              tip: 'شرب الماء خلال التمرين',
              desc: '250ml كل 20 دقيقة من التمرين',
            },
            {
              icon: '😴',
              tip: 'اشرب كوب قبل النوم',
              desc: 'يمنع الجفاف أثناء الليل',
            },
          ].map((tip, i) => (
            <View key={i} style={styles.tipCard}>
              <Text style={styles.tipIcon}>{tip.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>{tip.tip}</Text>
                <Text style={styles.tipDesc}>{tip.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Hydration Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إحصائيات الترطيب</Text>
          <View style={styles.statsGrid}>
            {[
              { label: 'اليوم', value: formatWater(todayStats.waterIntake), icon: '📅', color: Colors.info },
              { label: 'المتبقي', value: formatWater(Math.max(0, waterGoal - todayStats.waterIntake)), icon: '⬇️', color: Colors.warning },
              { label: 'الهدف', value: formatWater(waterGoal), icon: '🎯', color: Colors.success },
              { label: 'الأكواب', value: `${Math.floor(todayStats.waterIntake / 250)} كوب`, icon: '🥤', color: Colors.secondary },
            ].map((stat) => (
              <View key={stat.label} style={styles.statCard}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={[styles.statValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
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
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  mainSection: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  circleContent: {
    alignItems: 'center',
  },
  waterEmoji: { fontSize: 28, marginBottom: 4 },
  waterAmount: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.black,
  },
  waterGoal: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginBottom: 2,
  },
  waterPercent: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  statusCard: {
    marginTop: 20,
    backgroundColor: Colors.darkCard,
    borderRadius: 16,
    padding: 14,
    width: '100%',
    borderWidth: 1,
    alignItems: 'center',
  },
  statusText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    marginBottom: 4,
    textAlign: 'center',
  },
  adviceText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'center',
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
  quickBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    gap: 4,
  },
  quickBtnActive: {
    borderColor: Colors.info,
    backgroundColor: Colors.info + '15',
  },
  quickBtnEmoji: { fontSize: 24 },
  quickBtnAmount: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  quickBtnCalc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  emptyLog: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: Colors.darkCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'center',
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 10,
  },
  logEmoji: { fontSize: 20 },
  logAmount: {
    color: Colors.info,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    textAlign: 'right',
  },
  logTime: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  tipCard: {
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
  tipIcon: { fontSize: 24 },
  tipTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 2,
  },
  tipDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '47%',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    gap: 4,
  },
  statIcon: { fontSize: 24 },
  statValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.black,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
});
