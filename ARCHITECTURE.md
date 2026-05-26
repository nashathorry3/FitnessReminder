# FitGuardian - Architecture & Database Schema

## 🏗️ Architecture Overview

```
FitGuardian/
├── App.tsx                    # Entry point + Background Tasks
├── app.json                   # Expo config
├── package.json               # Dependencies
├── babel.config.js
├── tsconfig.json
└── src/
    ├── navigation/
    │   ├── AppNavigator.tsx   # Root navigator (Auth flow)
    │   └── TabNavigator.tsx   # Bottom tab navigator (8 tabs)
    ├── context/
    │   └── AppContext.tsx     # Global state (useReducer)
    ├── screens/
    │   ├── Onboarding/        # 2 screens
    │   ├── Dashboard/         # Main dashboard
    │   ├── Nutrition/         # Food tracking
    │   ├── Water/             # Water intake
    │   ├── Workout/           # Exercise tracking
    │   ├── GymTracker/        # Gym attendance + Geofencing
    │   ├── FridgeAlert/       # Smart fridge monitoring
    │   ├── AICoach/           # AI chatbot
    │   └── Profile/           # User settings & stats
    ├── components/
    │   └── common/
    │       ├── CircularProgress.tsx
    │       ├── ProgressBar.tsx
    │       ├── StatsCard.tsx
    │       ├── FridgeAlertModal.tsx  # 🚨 Fridge warning popup
    │       └── GymReminderModal.tsx  # 🏋️ Gym absence popup
    ├── services/
    │   ├── storageService.ts  # AsyncStorage wrapper
    │   ├── notificationService.ts  # Push notifications
    │   └── locationService.ts # GPS & Geofencing
    ├── utils/
    │   ├── calculations.ts    # BMI, TDEE, distance, etc.
    │   └── constants.ts       # Food DB, workout plans, messages
    ├── types/
    │   └── index.ts           # All TypeScript interfaces
    └── theme/
        ├── colors.ts          # Design system colors
        └── typography.ts      # Font sizes & weights
```

## 🗃️ Database Schema (AsyncStorage)

### UserProfile
```typescript
{
  id: string
  name: string
  age: number
  weight: number         // kg
  height: number         // cm
  gender: 'male' | 'female'
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'
  goal: 'loseWeight' | 'maintain' | 'gainMuscle'
  dailyCalorieGoal: number
  dailyWaterGoal: number // ml
  weeklyGymDays: number
  gymLocation?: GeoLocation
  fridgeLocation?: GeoLocation
  setupComplete: boolean
}
```

### GeoLocation
```typescript
{
  latitude: number
  longitude: number
  radius: number   // meters
  name?: string
}
```

### DailyStats (keyed by date)
```typescript
{
  date: string           // YYYY-MM-DD
  caloriesConsumed: number
  caloriesBurned: number
  waterIntake: number    // ml
  steps: number
  workoutMinutes: number
  gymVisited: boolean
  weight?: number
  sleepHours?: number
}
```

### MealEntry (keyed by date)
```typescript
{
  id: string
  date: string
  time: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  foods: FoodItem[]
  totalCalories: number
  totalProtein: number   // g
  totalCarbs: number     // g
  totalFat: number       // g
}
```

### WorkoutSession
```typescript
{
  id: string
  date: string
  type: WorkoutType
  duration: number       // minutes
  caloriesBurned: number
  exercises: Exercise[]
  completed: boolean
}
```

### WaterEntry (keyed by date)
```typescript
{
  id: string
  date: string
  time: string
  amount: number         // ml
}
```

## 🔔 Notification Channels

| Channel | Priority | Use |
|---------|----------|-----|
| fridge-alerts | MAX | Proximity alert |
| gym-reminders | HIGH | Absence reminder |
| water-reminders | DEFAULT | Hydration reminder |
| meal-reminders | DEFAULT | Meal time |

## 📍 Location Services

### Fridge Alert System
- **Trigger**: User within 3 meters of fridge location
- **Conditions**: Outside meal times OR >80% calorie goal reached
- **Action**: Show FridgeAlertModal + push notification

### Gym Tracker System
- **Trigger**: User within 100 meters of gym
- **Auto check-in**: Prompts to log gym visit
- **Absence Alert**: After 2+ consecutive days without gym

## 🧮 Calculations

### BMR (Mifflin-St Jeor)
- Male: `88.362 + 13.397×W + 4.799×H - 5.677×A`
- Female: `447.593 + 9.247×W + 3.098×H - 4.33×A`

### TDEE = BMR × Activity Multiplier
- Sedentary: 1.2
- Light: 1.375
- Moderate: 1.55
- Active: 1.725
- Very Active: 1.9

### Daily Goals
- Calories: TDEE ± goal adjustment (-500/0/+300)
- Water: `weight × 35ml + activity bonus`

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile Framework | React Native + Expo 50 |
| Language | TypeScript |
| Navigation | React Navigation 6 |
| State | React Context + useReducer |
| Storage | AsyncStorage |
| Location | expo-location + Geofencing |
| Notifications | expo-notifications |
| Charts | react-native-svg |
| Animations | react-native-reanimated |

## 🚀 Production Upgrade Path

For production scale:
- **Backend**: NestJS + PostgreSQL
- **Auth**: Firebase Auth / JWT
- **Push**: Firebase Cloud Messaging
- **Location**: Background geofencing with TaskManager
- **AI**: OpenAI GPT-4o API for real coaching
- **Analytics**: Firebase Analytics
