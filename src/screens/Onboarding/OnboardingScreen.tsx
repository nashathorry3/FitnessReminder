import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '🏋️',
    title: 'مرحباً بك في FitGuardian',
    subtitle: 'مدربك الشخصي الذكي',
    description:
      'تطبيق متكامل لمراقبة لياقتك البدنية، تغذيتك، وعاداتك اليومية. ابدأ رحلتك نحو جسم أفضل!',
    gradient: [Colors.primary, Colors.primaryDark],
  },
  {
    id: '2',
    emoji: '🍽️',
    title: 'تتبع تغذيتك بذكاء',
    subtitle: 'راقب كل ما تأكله',
    description:
      'سجل وجباتك، احسب السعرات تلقائياً، وتتبع البروتين والكربوهيدرات والدهون. معلوماتك الغذائية في يدك.',
    gradient: [Colors.secondary, Colors.secondaryDark],
  },
  {
    id: '3',
    emoji: '🚨',
    title: 'نظام تنبيه البراد الذكي',
    subtitle: 'حارس عاداتك الغذائية',
    description:
      'عند اقترابك من البراد خارج أوقات الوجبات، يُرسل لك التطبيق تنبيهاً فورياً مع بديل صحي مقترح!',
    gradient: [Colors.danger, '#C0392B'],
  },
  {
    id: '4',
    emoji: '🏃',
    title: 'تتبع الصالة الرياضية',
    subtitle: 'لا تفوّت يوم تمرين',
    description:
      'حدد موقع صالتك الرياضية وعدد الأيام المستهدفة. التطبيق يذكّرك تلقائياً إذا لم تحضر ويشرح لك فوائد الرياضة!',
    gradient: [Colors.accent, '#6A1FA5'],
  },
  {
    id: '5',
    emoji: '🤖',
    title: 'مدرب ذكاء اصطناعي',
    subtitle: 'نصائح شخصية مخصصة لك',
    description:
      'مدربك الافتراضي يحلل أداءك اليومي ويقدم توصيات مخصصة لتحقيق أهدافك بأسرع وقت ممكن.',
    gradient: [Colors.info, '#2980B9'],
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<any>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Setup');
    }
  };

  const handleSkip = () => {
    navigation.replace('Setup');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />

      <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
        <Text style={styles.skipText}>تخطى</Text>
      </TouchableOpacity>

      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={[styles.emojiGlow, { backgroundColor: item.gradient[0] + '30' }]} />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsContainer}>
        {slides.map((_, index) => {
          const inputRange = [
            (index - 1) * width,
            index * width,
            (index + 1) * width,
          ];
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[styles.dot, { width: dotWidth, opacity }]}
            />
          );
        })}
      </View>

      {/* Next Button */}
      <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
        <Text style={styles.nextBtnText}>
          {currentIndex === slides.length - 1 ? 'ابدأ الآن 🚀' : 'التالي →'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
    alignItems: 'center',
  },
  skipBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    color: Colors.textSecondary,
    fontSize: Typography.base,
  },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emojiContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  emoji: {
    fontSize: 120,
    zIndex: 1,
  },
  emojiGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  textContainer: {
    alignItems: 'center',
  },
  subtitle: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.black,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: Typography.base,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 30,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  nextBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 50,
    paddingVertical: 16,
    borderRadius: 30,
    marginBottom: 40,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  nextBtnText: {
    color: '#FFF',
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
});
