import { UserProfile } from '../types';

export function calculateBMR(profile: UserProfile): number {
  const { weight, height, age, gender } = profile;
  if (gender === 'male') {
    return 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age;
  }
  return 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age;
}

export function calculateTDEE(profile: UserProfile): number {
  const bmr = calculateBMR(profile);
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9,
  };
  return Math.round(bmr * multipliers[profile.activityLevel]);
}

export function calculateDailyCalorieGoal(profile: UserProfile): number {
  const tdee = calculateTDEE(profile);
  const adjustments = {
    loseWeight: -500,
    maintain: 0,
    gainMuscle: 300,
  };
  return tdee + adjustments[profile.goal];
}

export function calculateDailyWaterGoal(profile: UserProfile): number {
  // 35ml per kg body weight, adjusted for activity
  const base = profile.weight * 35;
  const activityBonus = {
    sedentary: 0,
    light: 200,
    moderate: 400,
    active: 600,
    veryActive: 800,
  };
  return Math.round(base + activityBonus[profile.activityLevel]);
}

export function calculateBMI(weight: number, height: number): number {
  const heightM = height / 100;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

export function getBMICategory(bmi: number): {
  label: string;
  color: string;
  emoji: string;
} {
  if (bmi < 18.5)
    return { label: 'نقص في الوزن', color: '#58A6FF', emoji: '⬇️' };
  if (bmi < 25) return { label: 'وزن طبيعي', color: '#3FB950', emoji: '✅' };
  if (bmi < 30)
    return { label: 'زيادة في الوزن', color: '#D29922', emoji: '⚠️' };
  return { label: 'سمنة', color: '#F85149', emoji: '🔴' };
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getCaloriesBurnedByExercise(
  met: number,
  weightKg: number,
  durationMin: number
): number {
  return Math.round((met * weightKg * durationMin) / 60);
}

export const MET_VALUES: Record<string, number> = {
  walking: 3.5,
  running: 9.8,
  cycling: 7.5,
  swimming: 8.0,
  strength: 5.0,
  hiit: 10.0,
  yoga: 2.5,
  cardio: 7.0,
};

export function formatCalories(cal: number): string {
  return `${cal.toLocaleString('ar-SA')} سعرة`;
}

export function formatWater(ml: number): string {
  if (ml >= 1000) return `${(ml / 1000).toFixed(1)} لتر`;
  return `${ml} مل`;
}

export function getProgressPercentage(current: number, goal: number): number {
  return Math.min(Math.round((current / goal) * 100), 100);
}

export function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getWeekDates(): string[] {
  const dates = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatArabicDate(dateStr: string): string {
  const date = new Date(dateStr);
  const days = [
    'الأحد',
    'الاثنين',
    'الثلاثاء',
    'الأربعاء',
    'الخميس',
    'الجمعة',
    'السبت',
  ];
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}
