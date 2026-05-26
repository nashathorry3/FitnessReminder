import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { GYM_BENEFITS } from '../../utils/constants';

interface Props {
  visible: boolean;
  onClose: () => void;
  daysAbsent: number;
  gymName?: string;
  onGoNow?: () => void;
  onSchedule?: () => void;
}

export default function GymReminderModal({
  visible,
  onClose,
  daysAbsent,
  gymName = 'الصالة الرياضية',
  onGoNow,
  onSchedule,
}: Props) {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      slideAnim.setValue(300);
    }
  }, [visible]);

  const getUrgencyLevel = () => {
    if (daysAbsent >= 7) return { color: Colors.danger, label: '🚨 تحذير عاجل!' };
    if (daysAbsent >= 5) return { color: Colors.warning, label: '⚠️ تذكير مهم' };
    return { color: Colors.primary, label: '💪 وقت التمرين!' };
  };

  const urgency = getUrgencyLevel();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { backgroundColor: urgency.color + '20' }]}>
            <Animated.Text
              style={[styles.headerEmoji, { transform: [{ scale: pulseAnim }] }]}
            >
              🏋️
            </Animated.Text>
            <View style={styles.headerText}>
              <Text style={[styles.urgencyLabel, { color: urgency.color }]}>
                {urgency.label}
              </Text>
              <Text style={styles.headerTitle}>
                مضت {daysAbsent} {daysAbsent === 1 ? 'يوم' : 'أيام'} بدون {gymName}
              </Text>
            </View>
          </View>

          {/* Lazy Avatar */}
          <View style={styles.avatarSection}>
            <Text style={styles.lazyAvatar}>🛋️</Text>
            <View style={styles.avatarBubble}>
              <Text style={styles.avatarText}>
                {daysAbsent >= 7
                  ? 'أنا كنبة... لا تكن مثلي! 😅'
                  : 'الراحة الزيادة ضارة! 💤'}
              </Text>
            </View>
          </View>

          {/* Stats Bar */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: urgency.color }]}>{daysAbsent}</Text>
              <Text style={styles.statLabel}>أيام الغياب</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: Colors.warning }]}>
                {daysAbsent * 300}+
              </Text>
              <Text style={styles.statLabel}>سعرة لم تحرق</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: Colors.secondary }]}>0</Text>
              <Text style={styles.statLabel}>تمارين هذا الأسبوع</Text>
            </View>
          </View>

          {/* Benefits */}
          <Text style={styles.benefitsTitle}>فوائد الذهاب للصالة:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.benefitsScroll}
            contentContainerStyle={styles.benefitsContent}
          >
            {GYM_BENEFITS.map((benefit, index) => (
              <View key={index} style={styles.benefitCard}>
                <Text style={styles.benefitIcon}>{benefit.icon}</Text>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDesc}>{benefit.desc}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Motivational Quote */}
          <View style={styles.quoteBox}>
            <Text style={styles.quote}>
              "الجسم يتحقق من العقل، والعقل يتحقق منك. اذهب للصالة! 💪"
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttons}>
            {onGoNow && (
              <TouchableOpacity
                style={[styles.btn, styles.primaryBtn]}
                onPress={onGoNow}
              >
                <Text style={styles.primaryBtnText}>🏃 اذهب الآن!</Text>
              </TouchableOpacity>
            )}
            {onSchedule && (
              <TouchableOpacity
                style={[styles.btn, styles.secondaryBtn]}
                onPress={onSchedule}
              >
                <Text style={styles.secondaryBtnText}>📅 جدول موعد</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, styles.dismissBtn]}
              onPress={onClose}
            >
              <Text style={styles.dismissBtnText}>غداً بإذن الله 🙈</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.darkCard,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 14,
  },
  headerEmoji: { fontSize: 40 },
  headerText: { flex: 1 },
  urgencyLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginBottom: 4,
    textAlign: 'right',
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    textAlign: 'right',
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  lazyAvatar: { fontSize: 50 },
  avatarBubble: {
    flex: 1,
    backgroundColor: Colors.darkElevated,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  avatarText: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: Colors.darkElevated,
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center' },
  statNum: {
    fontSize: Typography.xl,
    fontWeight: Typography.black,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    marginTop: 2,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.darkBorder,
  },
  benefitsTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    paddingHorizontal: 20,
    marginBottom: 10,
    textAlign: 'right',
  },
  benefitsScroll: { marginBottom: 16 },
  benefitsContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  benefitCard: {
    backgroundColor: Colors.darkElevated,
    borderRadius: 12,
    padding: 12,
    width: 130,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  benefitIcon: { fontSize: 28, marginBottom: 6 },
  benefitTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    marginBottom: 4,
  },
  benefitDesc: {
    color: Colors.textSecondary,
    fontSize: 10,
    textAlign: 'center',
  },
  quoteBox: {
    marginHorizontal: 16,
    padding: 12,
    backgroundColor: Colors.primary + '15',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    marginBottom: 16,
  },
  quote: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  buttons: {
    padding: 16,
    gap: 10,
    paddingBottom: 32,
  },
  btn: {
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  primaryBtn: { backgroundColor: Colors.secondary },
  primaryBtnText: {
    color: '#000',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
  secondaryBtn: {
    backgroundColor: Colors.darkElevated,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  secondaryBtnText: {
    color: Colors.secondary,
    fontWeight: Typography.semibold,
    fontSize: Typography.base,
  },
  dismissBtn: {
    backgroundColor: Colors.darkElevated,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  dismissBtnText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
  },
});
