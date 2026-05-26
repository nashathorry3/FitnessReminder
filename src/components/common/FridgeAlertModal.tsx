import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Vibration,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

interface Props {
  visible: boolean;
  onClose: () => void;
  caloriesConsumed: number;
  dailyGoal: number;
  onLogFood?: () => void;
}

const { width, height } = Dimensions.get('window');

export default function FridgeAlertModal({
  visible,
  onClose,
  caloriesConsumed,
  dailyGoal,
  onLogFood,
}: Props) {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Vibration.vibrate([0, 500, 200, 500, 200, 500]);

      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 6,
        useNativeDriver: true,
      }).start();

      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  const percentage = Math.round((caloriesConsumed / dailyGoal) * 100);
  const remaining = dailyGoal - caloriesConsumed;

  const getWarningLevel = () => {
    if (percentage >= 100) return { emoji: '🚫', color: Colors.danger, text: 'تجاوزت حدك اليومي!' };
    if (percentage >= 80) return { emoji: '⚠️', color: Colors.warning, text: 'أنت قريب من الحد!' };
    return { emoji: '🚨', color: Colors.primary, text: 'تحذير! أنت قريب من البراد' };
  };

  const warning = getWarningLevel();

  const alternatives = [
    '🥗 جرب سلطة خضراء خفيفة',
    '🍎 تفاحة أو موزة كوجبة خفيفة',
    '💧 ربما أنت عطشان؟ اشرب ماء أولاً',
    '🥒 خيار أو جزر كوجبة منخفضة السعرات',
    '☕ شاي أخضر بدون سكر',
  ];

  const alternative = alternatives[Math.floor(Date.now() / 1000) % alternatives.length];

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
            {
              transform: [
                { scale: scaleAnim },
                { translateX: shakeAnim },
              ],
            },
          ]}
        >
          {/* Warning Banner */}
          <View style={[styles.banner, { backgroundColor: warning.color }]}>
            <Text style={styles.bannerEmoji}>{warning.emoji}</Text>
            <Text style={styles.bannerText}>{warning.text}</Text>
          </View>

          {/* Fat Avatar */}
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>🍔</Text>
            <View style={styles.speechBubble}>
              <Text style={styles.speechText}>لا تأكلني! 😅</Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>السعرات اليوم:</Text>
              <Text style={[styles.statValue, { color: warning.color }]}>
                {caloriesConsumed} / {dailyGoal}
              </Text>
            </View>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: warning.color,
                  },
                ]}
              />
            </View>
            <Text style={styles.remaining}>
              {remaining > 0
                ? `متبقي لك: ${remaining} سعرة فقط`
                : `تجاوزت بـ ${Math.abs(remaining)} سعرة! 😱`}
            </Text>
          </View>

          {/* Alternative */}
          <View style={styles.alternativeBox}>
            <Text style={styles.alternativeTitle}>بديل صحي مقترح:</Text>
            <Text style={styles.alternativeText}>{alternative}</Text>
          </View>

          {/* Benefits */}
          <View style={styles.benefitsRow}>
            {['💪 ابقَ قوياً', '🎯 حقق هدفك', '🔥 احرق الدهون'].map((b, i) => (
              <View key={i} style={styles.benefit}>
                <Text style={styles.benefitText}>{b}</Text>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.buttons}>
            {onLogFood && (
              <TouchableOpacity
                style={[styles.btn, styles.logBtn]}
                onPress={onLogFood}
              >
                <Text style={styles.logBtnText}>📝 سجل الطعام</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, styles.closeBtn]}
              onPress={onClose}
            >
              <Text style={styles.closeBtnText}>ابتعد عن البراد 💪</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: Colors.darkCard,
    borderRadius: 24,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: Colors.danger + '40',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  bannerEmoji: { fontSize: 24 },
  bannerText: {
    color: '#FFF',
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    flex: 1,
    textAlign: 'right',
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  avatar: {
    fontSize: 80,
  },
  speechBubble: {
    backgroundColor: Colors.darkElevated,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  speechText: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
  },
  statValue: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  progressBg: {
    height: 8,
    backgroundColor: Colors.darkElevated,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  remaining: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
  alternativeBox: {
    margin: 16,
    padding: 12,
    backgroundColor: Colors.secondary + '15',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.secondary + '30',
  },
  alternativeTitle: {
    color: Colors.secondary,
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    marginBottom: 4,
    textAlign: 'right',
  },
  alternativeText: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    textAlign: 'right',
  },
  benefitsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  benefit: {
    flex: 1,
    backgroundColor: Colors.darkElevated,
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
  },
  benefitText: {
    color: Colors.textSecondary,
    fontSize: 10,
    textAlign: 'center',
  },
  buttons: {
    padding: 16,
    paddingTop: 0,
    gap: 10,
  },
  btn: {
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  logBtn: {
    backgroundColor: Colors.darkElevated,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  logBtnText: {
    color: Colors.textPrimary,
    fontWeight: Typography.semibold,
    fontSize: Typography.base,
  },
  closeBtn: {
    backgroundColor: Colors.primary,
  },
  closeBtnText: {
    color: '#FFF',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
});
