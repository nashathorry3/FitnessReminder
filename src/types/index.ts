export interface UserProfile {
  id: string;
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
  goal: 'loseWeight' | 'maintain' | 'gainMuscle';
  dailyCalorieGoal: number;
  dailyWaterGoal: number; // ml
  weeklyGymDays: number;
  gymLocation?: GeoLocation;
  fridgeLocation?: GeoLocation;
  avatar?: string;
  setupComplete: boolean;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  radius: number; // meters
  name?: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  type: WorkoutType;
  duration: number; // minutes
  caloriesBurned: number;
  exercises: Exercise[];
  completed: boolean;
  location?: GeoLocation;
}

export type WorkoutType =
  | 'cardio'
  | 'strength'
  | 'hiit'
  | 'yoga'
  | 'swimming'
  | 'cycling'
  | 'running'
  | 'other';

export interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  weight?: number; // kg
  duration?: number; // seconds
  caloriesBurned?: number;
  muscleGroup: string;
  completed: boolean;
}

export interface MealEntry {
  id: string;
  date: string;
  time: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: FoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  serving: number; // g
  unit: string;
  category: string;
}

export interface WaterEntry {
  id: string;
  date: string;
  time: string;
  amount: number; // ml
}

export interface DailyStats {
  date: string;
  caloriesConsumed: number;
  caloriesBurned: number;
  waterIntake: number;
  steps: number;
  workoutMinutes: number;
  gymVisited: boolean;
  weight?: number;
  sleepHours?: number;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalCalories: number;
  avgCalories: number;
  totalWorkouts: number;
  gymDaysAttended: number;
  totalWater: number;
  avgWater: number;
  weightChange: number;
  streak: number;
}

export interface Notification {
  id: string;
  type: 'fridge' | 'gym' | 'water' | 'meal' | 'workout' | 'achievement';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionable?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
  category: 'workout' | 'nutrition' | 'water' | 'streak' | 'weight';
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  daysPerWeek: number;
  duration: number; // weeks
  days: WorkoutDay[];
}

export interface WorkoutDay {
  dayNumber: number;
  name: string;
  focus: string;
  exercises: ExerciseTemplate[];
  isRestDay: boolean;
}

export interface ExerciseTemplate {
  name: string;
  sets: number;
  reps: string; // e.g., "8-12" or "60 sec"
  rest: number; // seconds
  muscleGroup: string;
  instructions: string[];
}

export interface AppSettings {
  darkMode: boolean;
  language: 'ar' | 'en';
  notifications: {
    fridgeAlert: boolean;
    gymReminder: boolean;
    waterReminder: boolean;
    mealReminder: boolean;
    workoutReminder: boolean;
  };
  fridgeAlertRadius: number; // meters
  gymCheckInRadius: number; // meters
  waterReminderInterval: number; // minutes
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
