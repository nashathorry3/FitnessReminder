import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import { UserProfile } from '../../types';

type Step = 'basic' | 'body' | 'goals' | 'done';

export default function SetupScreen() {
  const navigation = useNavigation<any>();
  const { saveUser } = useApp();
  const [step, setStep] = useState<Step>('basic');

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activityLevel, setActivityLevel] = useState<UserProfile['activityLevel']>('moderate');
  const [goal, setGoal] = useState<UserProfile['goal']>('loseWeight');
  const [weeklyGymDays, setWeeklyGymDays] = useState(5);

  const activityLevels = [
    { value: 'sedentary', label: 'قليل الحركة', emoji: '🛋️' },
    { value: 'light', label: 'نشاط خفيف', emoji: '🚶' },
    { value: 'moderate', label: 'نشاط متوسط', emoji: '🚴' },
    { value: 'active', label: 'نشاط عالي', emoji: '🏃' },
    { value: 'veryActive', label: 'رياضي محترف', emoji: '🏋️' },
  ] as const;

  const goals = [
    { value: 'loseWeight', label: 'إنقاص الوزن', emoji: '⬇️', desc: 'حرق الدهون وتنسيق الجسم' },
    { value: 'maintain', label: 'الحفاظ على الوزن', emoji: '⚖️', desc: 'الحفاظ على الوزن الحالي' },
    { value: 'gainMuscle', label: 'بناء العضلات', emoji: '💪', desc: 'زيادة الكتلة العضلية' },
  ] as const;

  const handleFinish = async () => {
    if (!name || !age || !weight || !height) {
      Alert.alert('خطأ', 'الرجاء إكمال جميع الحقول المطلوبة');
      return;
    }

    const profile: UserProfile = {
      id: Date.now().toString(),
      name,
      age: parseInt(age),
      gender,
      weight: parseFloat(weight),
      height: parseFloat(height),
      activityLevel,
      goal,
      weeklyGymDays,
      dailyCalorieGoal: 2000,
      dailyWaterGoal: 2500,
      setupComplete: true,
    };

    await saveUser(profile);
    navigation.replace('Main');
  };

  const renderBasicStep = () => (
    <View>
      <Text style={styles.stepTitle}>المعلومات الأساسية</Text>
      <Text style={styles.stepSubtitle}>أخبرنا عن نفسك</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>الاسم</Text>
        <TextInput
          style={styles.input}
          placeholder="اسمك الكريم"
          placeholderTextColor={Colors.textMuted}
          value={name}
          onChangeText={setName}
          textAlign="right"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>العمر</Text>
        <TextInput
          style={styles.input}
          placeholder="مثال: 25"
          placeholderTextColor={Colors.textMuted}
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          textAlign="right"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>الجنس</Text>
        <View style={styles.optionRow}>
          {[
            { value: 'male', label: 'ذكر', emoji: '👨' },
            { value: 'female', label: 'أنثى', emoji: '👩' },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.optionCard,
                gender === opt.value && styles.optionCardActive,
              ]}
              onPress={() => setGender(opt.value as 'male' | 'female')}
            >
              <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              <Text
                style={[
                  styles.optionLabel,
                  gender === opt.value && styles.optionLabelActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderBodyStep = () => (
    <View>
      <Text style={styles.stepTitle}>القياسات الجسدية</Text>
      <Text style={styles.stepSubtitle}>لحساب احتياجاتك بدقة</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>الوزن (كيلوغرام)</Text>
        <TextInput
          style={styles.input}
          placeholder="مثال: 75"
          placeholderTextColor={Colors.textMuted}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          textAlign="right"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>الطول (سنتيمتر)</Text>
        <TextInput
          style={styles.input}
          placeholder="مثال: 175"
          placeholderTextColor={Colors.textMuted}
          value={height}
          onChangeText={setHeight}
          keyboardType="decimal-pad"
          textAlign="right"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>مستوى النشاط</Text>
        {activityLevels.map((level) => (
          <TouchableOpacity
            key={level.value}
            style={[
              styles.activityCard,
              activityLevel === level.value && styles.activityCardActive,
            ]}
            onPress={() => setActivityLevel(level.value)}
          >
            <Text style={styles.activityEmoji}>{level.emoji}</Text>
            <Text
              style={[
                styles.activityLabel,
                activityLevel === level.value && styles.activityLabelActive,
              ]}
            >
              {level.label}
            </Text>
            {activityLevel === level.value && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderGoalsStep = () => (
    <View>
      <Text style={styles.stepTitle}>أهدافك</Text>
      <Text style={styles.stepSubtitle}>ما الذي تريد تحقيقه؟</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>هدفك الرئيسي</Text>
        {goals.map((g) => (
          <TouchableOpacity
            key={g.value}
            style={[
              styles.goalCard,
              goal === g.value && styles.goalCardActive,
            ]}
            onPress={() => setGoal(g.value)}
          >
            <Text style={styles.goalEmoji}>{g.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.goalLabel,
                  goal === g.value && styles.goalLabelActive,
                ]}
              >
                {g.label}
              </Text>
              <Text style={styles.goalDesc}>{g.desc}</Text>
            </View>
            {goal === g.value && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>
          أيام التمرين المستهدفة أسبوعياً: {weeklyGymDays} أيام
        </Text>
        <View style={styles.daySelector}>
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayBtn,
                weeklyGymDays >= day && styles.dayBtnActive,
              ]}
              onPress={() => setWeeklyGymDays(day)}
            >
              <Text
                style={[
                  styles.dayBtnText,
                  weeklyGymDays >= day && styles.dayBtnTextActive,
                ]}
              >
                {day}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const steps: Step[] = ['basic', 'body', 'goals'];
  const stepIndex = steps.indexOf(step);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          {steps.map((s, i) => (
            <View
              key={s}
              style={[
                styles.progressSegment,
                i <= stepIndex && styles.progressSegmentActive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressText}>
          {stepIndex + 1} / {steps.length}
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {step === 'basic' && renderBasicStep()}
        {step === 'body' && renderBodyStep()}
        {step === 'goals' && renderGoalsStep()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.bottomButtons}>
        {stepIndex > 0 && (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setStep(steps[stepIndex - 1])}
          >
            <Text style={styles.backBtnText}>← السابق</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextBtn, { flex: stepIndex > 0 ? 2 : 1 }]}
          onPress={() => {
            if (stepIndex < steps.length - 1) {
              setStep(steps[stepIndex + 1]);
            } else {
              handleFinish();
            }
          }}
        >
          <Text style={styles.nextBtnText}>
            {stepIndex === steps.length - 1 ? 'ابدأ! 🚀' : 'التالي →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  progressBar: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.darkElevated,
  },
  progressSegmentActive: {
    backgroundColor: Colors.primary,
  },
  progressText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepTitle: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.black,
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 4,
  },
  stepSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.base,
    textAlign: 'right',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 10,
  },
  input: {
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 16,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionCard: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.darkBorder,
  },
  optionCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  optionEmoji: { fontSize: 32, marginBottom: 6 },
  optionLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  optionLabelActive: {
    color: Colors.primary,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    gap: 12,
  },
  activityCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  activityEmoji: { fontSize: 24 },
  activityLabel: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: Typography.base,
    textAlign: 'right',
  },
  activityLabelActive: { color: Colors.primary },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    gap: 12,
  },
  goalCardActive: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.secondary + '15',
  },
  goalEmoji: { fontSize: 32 },
  goalLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 2,
  },
  goalLabelActive: { color: Colors.secondary },
  goalDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  checkmark: {
    color: Colors.secondary,
    fontSize: 20,
    fontWeight: Typography.bold,
  },
  daySelector: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  dayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.darkCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.darkBorder,
  },
  dayBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayBtnText: {
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    fontSize: Typography.base,
  },
  dayBtnTextActive: { color: '#FFF' },
  bottomButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 34,
    gap: 12,
    backgroundColor: Colors.dark,
    borderTopWidth: 1,
    borderTopColor: Colors.darkBorder,
  },
  backBtn: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  backBtnText: {
    color: Colors.textPrimary,
    fontWeight: Typography.semibold,
    fontSize: Typography.base,
  },
  nextBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#FFF',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
});
