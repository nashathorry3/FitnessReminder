import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// Stub for web platform
const Notifications: any = isWeb ? {
  setNotificationHandler: () => {},
  getPermissionsAsync: async () => ({ status: 'granted' }),
  requestPermissionsAsync: async () => ({ status: 'granted' }),
  setNotificationChannelAsync: async () => {},
  scheduleNotificationAsync: async () => 'web-stub',
  cancelAllScheduledNotificationsAsync: async () => {},
  addNotificationReceivedListener: () => ({ remove: () => {} }),
  addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
} : require('expo-notifications');

const Device: any = isWeb ? { isDevice: false } : require('expo-device');

if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

class NotificationService {
  async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) return false;

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('fridge-alerts', {
        name: 'تنبيهات البراد',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#FF6B35',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('gym-reminders', {
        name: 'تذكيرات الصالة',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00D4AA',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('water-reminders', {
        name: 'تذكيرات الماء',
        importance: Notifications.AndroidImportance.DEFAULT,
        lightColor: '#58A6FF',
        sound: 'default',
      });
    }

    return true;
  }

  async sendFridgeAlert(caloriesConsumed: number, dailyGoal: number): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 تحذير البراد! أنت قريب جداً!',
        body: `لقد استهلكت ${caloriesConsumed} سعرة من أصل ${dailyGoal} سعرة اليوم. فكر مرتين قبل الأكل!`,
        data: { type: 'fridge' },
        sound: 'default',
        priority: 'max',
        color: '#FF6B35',
      },
      trigger: null,
    });
  }

  async sendGymReminderNotification(
    daysAbsent: number,
    gymName: string
  ): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏋️ تذكير الصالة الرياضية',
        body: `مضت ${daysAbsent} أيام دون زيارة ${gymName}! جسمك يحتاج للحركة. تذكر فوائد الرياضة!`,
        data: { type: 'gym', daysAbsent },
        sound: 'default',
        priority: 'high',
        color: '#00D4AA',
      },
      trigger: null,
    });
  }

  async scheduleWaterReminders(intervalMinutes: number): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const messages = [
      { title: '💧 وقت شرب الماء!', body: 'لا تنسَ ترطيب جسمك. اشرب كوباً من الماء الآن!' },
      { title: '🌊 تذكير مائي', body: 'جسمك 60% ماء. حافظ على ترطيبه!' },
      { title: '💦 اشرب الماء الآن', body: 'الترطيب الجيد = طاقة أكثر وتركيز أفضل' },
    ];

    const msg = messages[Math.floor(Math.random() * messages.length)];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: msg.title,
        body: msg.body,
        data: { type: 'water' },
        sound: 'default',
        color: '#58A6FF',
      },
      trigger: {
        seconds: intervalMinutes * 60,
        repeats: true,
      },
    });
  }

  async scheduleDailyGymCheck(hour: number = 19, minute: number = 0): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏆 هل ذهبت للصالة اليوم؟',
        body: 'تحقق من الحضور وسجل تمرينك اليوم!',
        data: { type: 'gym_check' },
        sound: 'default',
        color: '#7B2FBE',
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
  }

  async scheduleMealReminders(): Promise<void> {
    const meals = [
      { hour: 8, minute: 0, meal: 'الإفطار' },
      { hour: 13, minute: 0, meal: 'الغداء' },
      { hour: 20, minute: 0, meal: 'العشاء' },
    ];

    for (const meal of meals) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🍽️ وقت ${meal.meal}`,
          body: `حان وقت ${meal.meal}! لا تنسَ تسجيل وجبتك وتتبع سعراتك.`,
          data: { type: 'meal', mealType: meal.meal },
          sound: 'default',
          color: '#FF6B35',
        },
        trigger: {
          hour: meal.hour,
          minute: meal.minute,
          repeats: true,
        },
      });
    }
  }

  async sendAchievementNotification(
    title: string,
    description: string
  ): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🏆 إنجاز جديد: ${title}`,
        body: description,
        data: { type: 'achievement' },
        sound: 'default',
        color: '#F0C040',
      },
      trigger: null,
    });
  }

  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  addNotificationListener(
    handler: (notification: Notifications.Notification) => void
  ) {
    return Notifications.addNotificationReceivedListener(handler);
  }

  addResponseListener(
    handler: (response: Notifications.NotificationResponse) => void
  ) {
    return Notifications.addNotificationResponseReceivedListener(handler);
  }
}

export default new NotificationService();
