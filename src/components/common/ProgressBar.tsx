import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';

interface Props {
  progress: number; // 0-100
  height?: number;
  color?: string;
  backgroundColor?: string;
  animated?: boolean;
  borderRadius?: number;
}

export default function ProgressBar({
  progress,
  height = 8,
  color = Colors.primary,
  backgroundColor = Colors.darkElevated,
  animated = true,
  borderRadius = 4,
}: Props) {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.timing(animatedWidth, {
        toValue: Math.min(progress, 100),
        duration: 600,
        useNativeDriver: false,
      }).start();
    } else {
      animatedWidth.setValue(Math.min(progress, 100));
    }
  }, [progress]);

  return (
    <View
      style={[
        styles.container,
        { height, backgroundColor, borderRadius },
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            height,
            backgroundColor: color,
            borderRadius,
            width: animatedWidth.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
