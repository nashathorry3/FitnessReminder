import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color: string;
  progress?: number;
  onPress?: () => void;
  style?: ViewStyle;
  darkMode?: boolean;
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon,
  color,
  progress,
  onPress,
  style,
  darkMode = true,
}: Props) {
  const bg = darkMode ? Colors.darkCard : Colors.lightCard;
  const textColor = darkMode ? Colors.textPrimary : Colors.textDark;
  const subColor = darkMode ? Colors.textSecondary : '#718096';

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: bg }, style]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.header}>
        <View style={[styles.iconBg, { backgroundColor: `${color}20` }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        {progress !== undefined && (
          <Text style={[styles.percent, { color }]}>{progress}%</Text>
        )}
      </View>

      <Text style={[styles.value, { color: textColor }]}>{value}</Text>
      <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: subColor }]}>{subtitle}</Text>
      )}

      {progress !== undefined && (
        <View style={styles.progressContainer}>
          <View style={[styles.progressBg, { backgroundColor: darkMode ? Colors.darkElevated : '#E2E8F0' }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: color,
                  width: `${Math.min(progress, 100)}%`,
                },
              ]}
            />
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
  percent: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  value: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.black,
    marginBottom: 2,
  },
  title: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: Typography.xs,
    marginBottom: 8,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBg: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
});
