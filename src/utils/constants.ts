export const TASK_NAMES = {
  BACKGROUND_LOCATION: 'BACKGROUND_LOCATION_TASK',
  GEOFENCE: 'GEOFENCE_TASK',
};

export const STORAGE_KEYS = {
  USER_PROFILE: '@fitguardian_user_profile',
  DAILY_STATS: '@fitguardian_daily_stats',
  WORKOUT_SESSIONS: '@fitguardian_workout_sessions',
  MEAL_ENTRIES: '@fitguardian_meal_entries',
  WATER_ENTRIES: '@fitguardian_water_entries',
  NOTIFICATIONS: '@fitguardian_notifications',
  ACHIEVEMENTS: '@fitguardian_achievements',
  SETTINGS: '@fitguardian_settings',
  WORKOUT_PLANS: '@fitguardian_workout_plans',
  AI_MESSAGES: '@fitguardian_ai_messages',
  GYM_VISITS: '@fitguardian_gym_visits',
};

export const DEFAULT_WATER_GOAL = 2500; // ml
export const DEFAULT_CALORIE_GOAL = 2000;
export const DEFAULT_STEPS_GOAL = 10000;
export const DEFAULT_GYM_DAYS = 5;

export const FRIDGE_ALERT_RADIUS = 3; // meters
export const GYM_CHECKIN_RADIUS = 100; // meters

export const MOTIVATIONAL_MESSAGES = {
  fridge: [
    '🚨 تنبيه! أنت قريب من البراد!',
    '⚠️ هل أنت جائع حقاً؟ فكر مرتين!',
    '🛑 وقف! تذكر هدفك اليوم',
    '💪 قوتك في الصبر! ابتعد عن البراد',
    '🎯 ركز على هدفك! البراد ليس صديقك الآن',
  ],
  gym: [
    '💪 جسمك ينتظرك في الصالة!',
    '🏋️ لم تذهب للرياضة منذ فترة. حان الوقت!',
    '🔥 حرق الدهون يبدأ بخطوة واحدة',
    '⚡ الطاقة تأتي من الحركة، ابدأ الآن!',
    '🏆 الأبطال لا يأخذون أعذاراً!',
  ],
  water: [
    '💧 اشرب الماء الآن! جسمك يحتاجه',
    '🌊 الترطيب = الطاقة. اشرب!',
    '💦 8 كوب يومياً للصحة المثالية',
  ],
};

export const GYM_BENEFITS = [
  {
    icon: '❤️',
    title: 'صحة القلب',
    desc: 'الرياضة تقلل خطر أمراض القلب بنسبة 35%',
  },
  {
    icon: '⚡',
    title: 'زيادة الطاقة',
    desc: 'التمرين يرفع مستوى الطاقة طوال اليوم',
  },
  {
    icon: '🧠',
    title: 'تقليل التوتر',
    desc: 'إفراز الإندورفين يحسن المزاج فوراً',
  },
  {
    icon: '🔥',
    title: 'حرق الدهون',
    desc: 'تحسين عملية الأيض وحرق السعرات',
  },
  {
    icon: '😴',
    title: 'نوم أفضل',
    desc: 'الرياضة تحسن جودة النوم بشكل كبير',
  },
  {
    icon: '💪',
    title: 'قوة العضلات',
    desc: 'بناء عضلات أقوى وجسم أكثر رشاقة',
  },
];

export const FOOD_DATABASE: Array<{
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  serving: number;
  unit: string;
  category: string;
}> = [
  {
    id: '1',
    name: 'صدر دجاج مشوي',
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    fiber: 0,
    serving: 100,
    unit: 'g',
    category: 'بروتين',
  },
  {
    id: '2',
    name: 'أرز أبيض مطبوخ',
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    fiber: 0.4,
    serving: 100,
    unit: 'g',
    category: 'كربوهيدرات',
  },
  {
    id: '3',
    name: 'بيضة كاملة',
    calories: 78,
    protein: 6,
    carbs: 0.6,
    fat: 5,
    fiber: 0,
    serving: 50,
    unit: 'g',
    category: 'بروتين',
  },
  {
    id: '4',
    name: 'موز',
    calories: 89,
    protein: 1.1,
    carbs: 23,
    fat: 0.3,
    fiber: 2.6,
    serving: 100,
    unit: 'g',
    category: 'فواكه',
  },
  {
    id: '5',
    name: 'حليب كامل الدسم',
    calories: 61,
    protein: 3.2,
    carbs: 4.8,
    fat: 3.3,
    fiber: 0,
    serving: 100,
    unit: 'ml',
    category: 'منتجات ألبان',
  },
  {
    id: '6',
    name: 'زبادي يوناني',
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    fiber: 0,
    serving: 100,
    unit: 'g',
    category: 'منتجات ألبان',
  },
  {
    id: '7',
    name: 'لوز',
    calories: 579,
    protein: 21,
    carbs: 22,
    fat: 50,
    fiber: 12.5,
    serving: 100,
    unit: 'g',
    category: 'مكسرات',
  },
  {
    id: '8',
    name: 'تفاح',
    calories: 52,
    protein: 0.3,
    carbs: 14,
    fat: 0.2,
    fiber: 2.4,
    serving: 100,
    unit: 'g',
    category: 'فواكه',
  },
  {
    id: '9',
    name: 'خبز قمح كامل',
    calories: 247,
    protein: 13,
    carbs: 41,
    fat: 4.2,
    fiber: 6.8,
    serving: 100,
    unit: 'g',
    category: 'كربوهيدرات',
  },
  {
    id: '10',
    name: 'سلطة خضراء',
    calories: 20,
    protein: 1.5,
    carbs: 3.3,
    fat: 0.2,
    fiber: 2,
    serving: 100,
    unit: 'g',
    category: 'خضروات',
  },
  {
    id: '11',
    name: 'تونة معلبة في الماء',
    calories: 116,
    protein: 25.5,
    carbs: 0,
    fat: 1,
    fiber: 0,
    serving: 100,
    unit: 'g',
    category: 'بروتين',
  },
  {
    id: '12',
    name: 'شوفان مطبوخ',
    calories: 68,
    protein: 2.4,
    carbs: 12,
    fat: 1.4,
    fiber: 1.7,
    serving: 100,
    unit: 'g',
    category: 'كربوهيدرات',
  },
  {
    id: '13',
    name: 'سمك سلمون',
    calories: 208,
    protein: 20,
    carbs: 0,
    fat: 13,
    fiber: 0,
    serving: 100,
    unit: 'g',
    category: 'بروتين',
  },
  {
    id: '14',
    name: 'بطاطا حلوة',
    calories: 86,
    protein: 1.6,
    carbs: 20,
    fat: 0.1,
    fiber: 3,
    serving: 100,
    unit: 'g',
    category: 'كربوهيدرات',
  },
  {
    id: '15',
    name: 'أفوكادو',
    calories: 160,
    protein: 2,
    carbs: 9,
    fat: 15,
    fiber: 7,
    serving: 100,
    unit: 'g',
    category: 'دهون صحية',
  },
];

export const WORKOUT_PLANS = [
  {
    id: '1',
    name: 'خطة المبتدئين - 4 أسابيع',
    description: 'مناسبة للمبتدئين الذين يريدون البدء بتمارين أساسية',
    level: 'beginner' as const,
    daysPerWeek: 3,
    duration: 4,
    days: [
      {
        dayNumber: 1,
        name: 'الصدر والكتف',
        focus: 'Push',
        isRestDay: false,
        exercises: [
          {
            name: 'بنش برس',
            sets: 3,
            reps: '8-10',
            rest: 90,
            muscleGroup: 'الصدر',
            instructions: [
              'استلقِ على المقعد',
              'أمسك الباربيل بعرض الكتفين',
              'انزل ببطء ثم ادفع للأعلى',
            ],
          },
          {
            name: 'ضغط الكتف',
            sets: 3,
            reps: '10-12',
            rest: 60,
            muscleGroup: 'الكتف',
            instructions: ['اجلس مستقيماً', 'ارفع الدمبلز للأعلى', 'عد ببطء'],
          },
          {
            name: 'تمرين الضغط',
            sets: 3,
            reps: '12-15',
            rest: 60,
            muscleGroup: 'الصدر',
            instructions: [
              'يداك بعرض الكتفين',
              'جسمك مستقيم',
              'انزل حتى تلمس الأرض',
            ],
          },
        ],
      },
      {
        dayNumber: 2,
        name: 'الظهر والبايسبس',
        focus: 'Pull',
        isRestDay: false,
        exercises: [
          {
            name: 'تجديف بالباربيل',
            sets: 3,
            reps: '8-10',
            rest: 90,
            muscleGroup: 'الظهر',
            instructions: [
              'انحنِ للأمام',
              'أمسك الباربيل',
              'اسحب نحو بطنك',
            ],
          },
          {
            name: 'كيرل بايسبس',
            sets: 3,
            reps: '10-12',
            rest: 60,
            muscleGroup: 'البايسبس',
            instructions: ['قف مستقيماً', 'ارفع الدمبل ببطء', 'عد للأسفل'],
          },
        ],
      },
      {
        dayNumber: 3,
        name: 'الأرجل والبطن',
        focus: 'Legs + Core',
        isRestDay: false,
        exercises: [
          {
            name: 'سكوات',
            sets: 4,
            reps: '10-12',
            rest: 90,
            muscleGroup: 'الفخذ',
            instructions: [
              'قدماك بعرض الكتفين',
              'انزل كأنك تجلس',
              'ركبتاك لا تتجاوزان أصابع القدم',
            ],
          },
          {
            name: 'كرنش للبطن',
            sets: 3,
            reps: '20',
            rest: 45,
            muscleGroup: 'البطن',
            instructions: [
              'استلقِ على ظهرك',
              'يداك خلف رأسك',
              'ارفع كتفيك للأعلى',
            ],
          },
        ],
      },
    ],
  },
];
