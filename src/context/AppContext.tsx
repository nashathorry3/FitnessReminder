import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import {
  UserProfile,
  DailyStats,
  WorkoutSession,
  MealEntry,
  WaterEntry,
  AppSettings,
  AIMessage,
} from '../types';
import storageService from '../services/storageService';
import notificationService from '../services/notificationService';
import {
  getTodayDate,
  calculateDailyCalorieGoal,
  calculateDailyWaterGoal,
} from '../utils/calculations';

interface AppState {
  user: UserProfile | null;
  todayStats: DailyStats;
  workoutSessions: WorkoutSession[];
  todayMeals: MealEntry[];
  todayWater: WaterEntry[];
  gymVisits: string[];
  settings: AppSettings;
  aiMessages: AIMessage[];
  isLoading: boolean;
  darkMode: boolean;
  fridgeAlertActive: boolean;
  gymReminderActive: boolean;
}

type AppAction =
  | { type: 'SET_USER'; payload: UserProfile }
  | { type: 'SET_TODAY_STATS'; payload: DailyStats }
  | { type: 'SET_WORKOUT_SESSIONS'; payload: WorkoutSession[] }
  | { type: 'SET_TODAY_MEALS'; payload: MealEntry[] }
  | { type: 'SET_TODAY_WATER'; payload: WaterEntry[] }
  | { type: 'SET_GYM_VISITS'; payload: string[] }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'SET_AI_MESSAGES'; payload: AIMessage[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'SET_FRIDGE_ALERT'; payload: boolean }
  | { type: 'SET_GYM_REMINDER'; payload: boolean }
  | { type: 'ADD_WATER'; payload: WaterEntry }
  | { type: 'ADD_MEAL'; payload: MealEntry }
  | { type: 'ADD_WORKOUT'; payload: WorkoutSession }
  | { type: 'ADD_GYM_VISIT'; payload: string }
  | { type: 'ADD_AI_MESSAGE'; payload: AIMessage };

function getTodayStatsDefault(date: string): DailyStats {
  return {
    date,
    caloriesConsumed: 0,
    caloriesBurned: 0,
    waterIntake: 0,
    steps: 0,
    workoutMinutes: 0,
    gymVisited: false,
  };
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_TODAY_STATS':
      return { ...state, todayStats: action.payload };
    case 'SET_WORKOUT_SESSIONS':
      return { ...state, workoutSessions: action.payload };
    case 'SET_TODAY_MEALS':
      return { ...state, todayMeals: action.payload };
    case 'SET_TODAY_WATER':
      return { ...state, todayWater: action.payload };
    case 'SET_GYM_VISITS':
      return { ...state, gymVisits: action.payload };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'SET_AI_MESSAGES':
      return { ...state, aiMessages: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'SET_FRIDGE_ALERT':
      return { ...state, fridgeAlertActive: action.payload };
    case 'SET_GYM_REMINDER':
      return { ...state, gymReminderActive: action.payload };
    case 'ADD_WATER': {
      const newWater = [...state.todayWater, action.payload];
      const totalWater = newWater.reduce((sum, w) => sum + w.amount, 0);
      return {
        ...state,
        todayWater: newWater,
        todayStats: { ...state.todayStats, waterIntake: totalWater },
      };
    }
    case 'ADD_MEAL': {
      const newMeals = [...state.todayMeals, action.payload];
      const totalCal = newMeals.reduce((sum, m) => sum + m.totalCalories, 0);
      return {
        ...state,
        todayMeals: newMeals,
        todayStats: { ...state.todayStats, caloriesConsumed: totalCal },
      };
    }
    case 'ADD_WORKOUT': {
      const newSessions = [...state.workoutSessions, action.payload];
      const todayDate = getTodayDate();
      const todaySessions = newSessions.filter(
        (s) => s.date === todayDate && s.completed
      );
      const totalBurned = todaySessions.reduce(
        (sum, s) => sum + s.caloriesBurned,
        0
      );
      const totalMinutes = todaySessions.reduce(
        (sum, s) => sum + s.duration,
        0
      );
      return {
        ...state,
        workoutSessions: newSessions,
        todayStats: {
          ...state.todayStats,
          caloriesBurned: totalBurned,
          workoutMinutes: totalMinutes,
        },
      };
    }
    case 'ADD_GYM_VISIT': {
      if (state.gymVisits.includes(action.payload)) return state;
      return {
        ...state,
        gymVisits: [...state.gymVisits, action.payload],
        todayStats: { ...state.todayStats, gymVisited: true },
      };
    }
    case 'ADD_AI_MESSAGE':
      return { ...state, aiMessages: [...state.aiMessages, action.payload] };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  saveUser: (user: UserProfile) => Promise<void>;
  addWaterEntry: (amount: number) => Promise<void>;
  addMealEntry: (meal: MealEntry) => Promise<void>;
  addWorkoutSession: (session: WorkoutSession) => Promise<void>;
  checkInGym: () => Promise<void>;
  sendAIMessage: (content: string) => Promise<void>;
  refreshTodayData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const defaultSettings: AppSettings = {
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const today = getTodayDate();

  const [state, dispatch] = useReducer(reducer, {
    user: null,
    todayStats: getTodayStatsDefault(today),
    workoutSessions: [],
    todayMeals: [],
    todayWater: [],
    gymVisits: [],
    settings: defaultSettings,
    aiMessages: [],
    isLoading: true,
    darkMode: true,
    fridgeAlertActive: false,
    gymReminderActive: false,
  });

  useEffect(() => {
    initializeApp();
  }, []);

  async function initializeApp() {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      await notificationService.requestPermissions();

      const [user, todayStats, meals, water, gymVisits, settings, aiMessages, workouts] =
        await Promise.all([
          storageService.getUserProfile(),
          storageService.getDailyStats(today),
          storageService.getMealEntries(today),
          storageService.getWaterEntries(today),
          storageService.getGymVisits(),
          storageService.getSettings(),
          storageService.getAIMessages(),
          storageService.getWorkoutSessions(),
        ]);

      if (user) dispatch({ type: 'SET_USER', payload: user });
      if (todayStats) dispatch({ type: 'SET_TODAY_STATS', payload: todayStats });
      else dispatch({ type: 'SET_TODAY_STATS', payload: getTodayStatsDefault(today) });

      dispatch({ type: 'SET_TODAY_MEALS', payload: meals });
      dispatch({ type: 'SET_TODAY_WATER', payload: water });
      dispatch({ type: 'SET_GYM_VISITS', payload: gymVisits });
      dispatch({ type: 'SET_SETTINGS', payload: settings });
      dispatch({ type: 'SET_AI_MESSAGES', payload: aiMessages });
      dispatch({ type: 'SET_WORKOUT_SESSIONS', payload: workouts });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }

  const saveUser = useCallback(async (user: UserProfile) => {
    const calGoal = calculateDailyCalorieGoal(user);
    const waterGoal = calculateDailyWaterGoal(user);
    const updated = { ...user, dailyCalorieGoal: calGoal, dailyWaterGoal: waterGoal };
    await storageService.saveUserProfile(updated);
    dispatch({ type: 'SET_USER', payload: updated });
  }, []);

  const addWaterEntry = useCallback(async (amount: number) => {
    const entry: WaterEntry = {
      id: Date.now().toString(),
      date: today,
      time: new Date().toTimeString().slice(0, 5),
      amount,
    };
    await storageService.saveWaterEntry(entry);
    dispatch({ type: 'ADD_WATER', payload: entry });
  }, [today]);

  const addMealEntry = useCallback(async (meal: MealEntry) => {
    await storageService.saveMealEntry(meal);
    dispatch({ type: 'ADD_MEAL', payload: meal });
  }, []);

  const addWorkoutSession = useCallback(async (session: WorkoutSession) => {
    await storageService.saveWorkoutSession(session);
    dispatch({ type: 'ADD_WORKOUT', payload: session });
  }, []);

  const checkInGym = useCallback(async () => {
    await storageService.addGymVisit(today);
    dispatch({ type: 'ADD_GYM_VISIT', payload: today });
  }, [today]);

  const sendAIMessage = useCallback(async (content: string) => {
    const userMsg: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    await storageService.saveAIMessage(userMsg);
    dispatch({ type: 'ADD_AI_MESSAGE', payload: userMsg });

    // Simulate AI response
    const aiResponse = generateAIResponse(content, state);
    const assistantMsg: AIMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date().toISOString(),
    };
    setTimeout(async () => {
      await storageService.saveAIMessage(assistantMsg);
      dispatch({ type: 'ADD_AI_MESSAGE', payload: assistantMsg });
    }, 1000);
  }, [state]);

  const refreshTodayData = useCallback(async () => {
    const [meals, water, todayStats] = await Promise.all([
      storageService.getMealEntries(today),
      storageService.getWaterEntries(today),
      storageService.getDailyStats(today),
    ]);
    dispatch({ type: 'SET_TODAY_MEALS', payload: meals });
    dispatch({ type: 'SET_TODAY_WATER', payload: water });
    if (todayStats) dispatch({ type: 'SET_TODAY_STATS', payload: todayStats });
  }, [today]);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        saveUser,
        addWaterEntry,
        addMealEntry,
        addWorkoutSession,
        checkInGym,
        sendAIMessage,
        refreshTodayData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

function generateAIResponse(userMessage: string, state: AppState): string {
  const msg = userMessage.toLowerCase();
  const { todayStats, user } = state;

  if (msg.includes('سعرات') || msg.includes('كالوري')) {
    const remaining = (user?.dailyCalorieGoal || 2000) - todayStats.caloriesConsumed;
    return `📊 لقد استهلكت اليوم ${todayStats.caloriesConsumed} سعرة حرارية. المتبقي لك ${remaining} سعرة. ${remaining > 500 ? 'ممتاز! أنت في المسار الصحيح.' : 'كن حذراً من تناول المزيد من الطعام اليوم.'}`;
  }

  if (msg.includes('ماء') || msg.includes('شرب')) {
    const remaining = (user?.dailyWaterGoal || 2500) - todayStats.waterIntake;
    return `💧 شربت اليوم ${todayStats.waterIntake} مل من الماء. تحتاج ${Math.max(0, remaining)} مل إضافية لتحقيق هدفك اليومي. ${remaining <= 0 ? 'أحسنت! حققت هدف الماء اليوم! 🎉' : 'استمر في الشرب!'}`;
  }

  if (msg.includes('تمرين') || msg.includes('رياضة')) {
    return `🏋️ أنصحك بممارسة ${todayStats.workoutMinutes === 0 ? '30-45 دقيقة من التمارين اليوم' : `مزيد من التمارين - لقد أنجزت ${todayStats.workoutMinutes} دقيقة حتى الآن`}. الجمع بين تمارين القوة والكارديو مثالي لحرق الدهون وبناء العضلات.`;
  }

  if (msg.includes('وزن') || msg.includes('دايت')) {
    return `⚖️ لتخسير الوزن بشكل صحي، احرص على:\n✅ عجز 500 سعرة يومياً\n✅ 150 دقيقة رياضة أسبوعياً\n✅ 8 أكواب ماء يومياً\n✅ نوم 7-8 ساعات\n\nأنت تسير في الاتجاه الصحيح! 💪`;
  }

  if (msg.includes('نصيحة') || msg.includes('نصائح')) {
    const tips = [
      '💡 اشرب كوب ماء قبل كل وجبة لتقليل الشهية.',
      '💡 تناول البروتين في كل وجبة للحفاظ على الكتلة العضلية.',
      '💡 المشي 10,000 خطوة يومياً يساعد في حرق 300-400 سعرة إضافية.',
      '💡 النوم الجيد أساسي لفقدان الوزن - قلة النوم تزيد هرمون الجوع!',
      '💡 تناول الخضروات قبل الوجبة الرئيسية لتحسين الهضم والشبع.',
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  }

  if (msg.includes('مرحبا') || msg.includes('هلا') || msg.includes('أهلا')) {
    return `مرحباً ${user?.name || ''}! 👋 أنا مدربك الشخصي الذكي. كيف يمكنني مساعدتك اليوم؟\n\nيمكنني مساعدتك في:\n🍽️ تتبع التغذية\n💪 خطط التمارين\n💧 متابعة الماء\n⚖️ تحقيق أهدافك`;
  }

  return `📝 فهمت سؤالك! بناءً على بياناتك اليوم:\n\n🔥 السعرات: ${todayStats.caloriesConsumed}\n💧 الماء: ${todayStats.waterIntake} مل\n⏱️ التمارين: ${todayStats.workoutMinutes} دقيقة\n\nهل تريد نصيحة محددة حول التغذية أو التمارين؟`;
}
