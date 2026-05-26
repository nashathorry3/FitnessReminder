import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';
import {
  UserProfile,
  DailyStats,
  WorkoutSession,
  MealEntry,
  WaterEntry,
  AppSettings,
  AIMessage,
} from '../types';

class StorageService {
  async getUserProfile(): Promise<UserProfile | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return data ? JSON.parse(data) : null;
  }

  async saveUserProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.USER_PROFILE,
      JSON.stringify(profile)
    );
  }

  async getDailyStats(date: string): Promise<DailyStats | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STATS);
    const allStats: Record<string, DailyStats> = data
      ? JSON.parse(data)
      : {};
    return allStats[date] || null;
  }

  async saveDailyStats(stats: DailyStats): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STATS);
    const allStats: Record<string, DailyStats> = data
      ? JSON.parse(data)
      : {};
    allStats[stats.date] = stats;
    await AsyncStorage.setItem(
      STORAGE_KEYS.DAILY_STATS,
      JSON.stringify(allStats)
    );
  }

  async getAllDailyStats(): Promise<Record<string, DailyStats>> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STATS);
    return data ? JSON.parse(data) : {};
  }

  async getWorkoutSessions(): Promise<WorkoutSession[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_SESSIONS);
    return data ? JSON.parse(data) : [];
  }

  async saveWorkoutSession(session: WorkoutSession): Promise<void> {
    const sessions = await this.getWorkoutSessions();
    const idx = sessions.findIndex((s) => s.id === session.id);
    if (idx >= 0) sessions[idx] = session;
    else sessions.push(session);
    await AsyncStorage.setItem(
      STORAGE_KEYS.WORKOUT_SESSIONS,
      JSON.stringify(sessions)
    );
  }

  async getMealEntries(date: string): Promise<MealEntry[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_ENTRIES);
    const allMeals: Record<string, MealEntry[]> = data
      ? JSON.parse(data)
      : {};
    return allMeals[date] || [];
  }

  async saveMealEntry(entry: MealEntry): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_ENTRIES);
    const allMeals: Record<string, MealEntry[]> = data
      ? JSON.parse(data)
      : {};
    if (!allMeals[entry.date]) allMeals[entry.date] = [];
    const idx = allMeals[entry.date].findIndex((m) => m.id === entry.id);
    if (idx >= 0) allMeals[entry.date][idx] = entry;
    else allMeals[entry.date].push(entry);
    await AsyncStorage.setItem(
      STORAGE_KEYS.MEAL_ENTRIES,
      JSON.stringify(allMeals)
    );
  }

  async deleteMealEntry(date: string, entryId: string): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_ENTRIES);
    const allMeals: Record<string, MealEntry[]> = data
      ? JSON.parse(data)
      : {};
    if (allMeals[date]) {
      allMeals[date] = allMeals[date].filter((m) => m.id !== entryId);
    }
    await AsyncStorage.setItem(
      STORAGE_KEYS.MEAL_ENTRIES,
      JSON.stringify(allMeals)
    );
  }

  async getWaterEntries(date: string): Promise<WaterEntry[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WATER_ENTRIES);
    const allWater: Record<string, WaterEntry[]> = data
      ? JSON.parse(data)
      : {};
    return allWater[date] || [];
  }

  async saveWaterEntry(entry: WaterEntry): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WATER_ENTRIES);
    const allWater: Record<string, WaterEntry[]> = data
      ? JSON.parse(data)
      : {};
    if (!allWater[entry.date]) allWater[entry.date] = [];
    allWater[entry.date].push(entry);
    await AsyncStorage.setItem(
      STORAGE_KEYS.WATER_ENTRIES,
      JSON.stringify(allWater)
    );
  }

  async getGymVisits(): Promise<string[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.GYM_VISITS);
    return data ? JSON.parse(data) : [];
  }

  async addGymVisit(date: string): Promise<void> {
    const visits = await this.getGymVisits();
    if (!visits.includes(date)) {
      visits.push(date);
      await AsyncStorage.setItem(
        STORAGE_KEYS.GYM_VISITS,
        JSON.stringify(visits)
      );
    }
  }

  async getSettings(): Promise<AppSettings> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) return JSON.parse(data);
    return {
      darkMode: true,
      language: 'ar',
      notifications: {
        fridgeAlert: true,
        gymReminder: true,
        waterReminder: true,
        mealReminder: true,
        workoutReminder: true,
      },
      fridgeAlertRadius: 3,
      gymCheckInRadius: 100,
      waterReminderInterval: 120,
    };
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.SETTINGS,
      JSON.stringify(settings)
    );
  }

  async getAIMessages(): Promise<AIMessage[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.AI_MESSAGES);
    return data ? JSON.parse(data) : [];
  }

  async saveAIMessage(message: AIMessage): Promise<void> {
    const messages = await this.getAIMessages();
    messages.push(message);
    const last50 = messages.slice(-50);
    await AsyncStorage.setItem(
      STORAGE_KEYS.AI_MESSAGES,
      JSON.stringify(last50)
    );
  }

  async clearAllData(): Promise<void> {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  }
}

export default new StorageService();
