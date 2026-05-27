import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Animated,
  Platform,
} from 'react-native';
const Location: any = Platform.OS === 'web' ? {
  requestForegroundPermissionsAsync: async () => ({ status: 'granted' }),
  getCurrentPositionAsync: async () => ({ coords: { latitude: 24.7136, longitude: 46.6753 } }),
  watchPositionAsync: async (_o: any, cb: any) => { cb({ coords: { latitude: 24.7136, longitude: 46.6753 } }); return { remove: () => {} }; },
  Accuracy: { High: 4 },
} : require('expo-location');
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import FridgeAlertModal from '../../components/common/FridgeAlertModal';
import locationService from '../../services/locationService';
import notificationService from '../../services/notificationService';
import { calculateDistance } from '../../utils/calculations';

export default function FridgeAlertScreen() {
  const { state, dispatch } = useApp();
  const { user, todayStats, settings } = state;

  const [alertEnabled, setAlertEnabled] = useState(settings.notifications.fridgeAlert);
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [distanceToFridge, setDistanceToFridge] = useState<number | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const watchRef = useRef<any>(null);

  const calGoal = user?.dailyCalorieGoal || 2000;
  const percentage = Math.round((todayStats.caloriesConsumed / calGoal) * 100);

  useEffect(() => {
    if (alertEnabled) {
      startMonitoring();
      startPulse();
    } else {
      stopMonitoring();
    }
    return () => stopMonitoring();
  }, [alertEnabled]);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  };

  const startMonitoring = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    watchRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 1 },
      (location) => {
        const { latitude, longitude } = location.coords;
        setUserLocation({ lat: latitude, lon: longitude });

        if (user?.fridgeLocation) {
          const dist = calculateDistance(
            latitude,
            longitude,
            user.fridgeLocation.latitude,
            user.fridgeLocation.longitude
          );
          setDistanceToFridge(Math.round(dist));

          if (dist <= (settings.fridgeAlertRadius || 3)) {
            const shouldAlert =
              percentage >= 80 ||
              !isCurrentlyMealTime();

            if (shouldAlert) {
              setAlertModalVisible(true);
              notificationService.sendFridgeAlert(
                todayStats.caloriesConsumed,
                calGoal
              );
            }
          }
        }
      }
    );
  };

  const stopMonitoring = () => {
    if (watchRef.current) {
      watchRef.current.remove();
      watchRef.current = null;
    }
  };

  const setFridgeLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('خطأ', 'نحتاج إذن الموقع');
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    const address = await locationService.reverseGeocode(
      location.coords.latitude,
      location.coords.longitude
    );

    if (user) {
      const updated = {
        ...user,
        fridgeLocation: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          radius: settings.fridgeAlertRadius || 3,
          name: 'البراد - ' + address,
        },
      };
      dispatch({ type: 'SET_USER', payload: updated });
      Alert.alert(
        '✅ تم تحديد موقع البراد!',
        'سيتم إرسال تنبيه عندما تقترب منه خارج أوقات الوجبات'
      );
    }
  };

  const testAlert = () => {
    setAlertModalVisible(true);
    notificationService.sendFridgeAlert(
      todayStats.caloriesConsumed,
      calGoal
    );
  };

  const isCurrentlyMealTime = () => {
    const hour = new Date().getHours();
    return (
      (hour >= 7 && hour <= 10) ||
      (hour >= 12 && hour <= 14) ||
      (hour >= 19 && hour <= 21)
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>تنبيه البراد 🚨</Text>
          <Text style={styles.subtitle}>حارس عاداتك الغذائية</Text>
        </View>

        {/* Status Card */}
        <Animated.View
          style={[
            styles.statusCard,
            alertEnabled && {
              borderColor: Colors.danger + '60',
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Text style={styles.statusEmoji}>{alertEnabled ? '🛡️' : '😴'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.statusTitle}>
              {alertEnabled ? 'النظام نشط' : 'النظام متوقف'}
            </Text>
            <Text style={styles.statusDesc}>
              {alertEnabled
                ? 'يراقب اقترابك من البراد'
                : 'قم بتفعيل النظام للحماية'}
            </Text>
          </View>
          <Switch
            value={alertEnabled}
            onValueChange={setAlertEnabled}
            trackColor={{ false: Colors.darkElevated, true: Colors.danger + '80' }}
            thumbColor={alertEnabled ? Colors.danger : Colors.textSecondary}
          />
        </Animated.View>

        {/* Calorie Status */}
        <View style={styles.calCard}>
          <Text style={styles.cardTitle}>حالة السعرات اليوم</Text>
          <View style={styles.calProgress}>
            <View
              style={[
                styles.calFill,
                {
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor:
                    percentage >= 100
                      ? Colors.danger
                      : percentage >= 80
                      ? Colors.warning
                      : Colors.success,
                },
              ]}
            />
          </View>
          <View style={styles.calInfo}>
            <Text style={styles.calConsumed}>
              {todayStats.caloriesConsumed} / {calGoal}
            </Text>
            <Text
              style={[
                styles.calPercent,
                {
                  color:
                    percentage >= 100 ? Colors.danger : Colors.textPrimary,
                },
              ]}
            >
              {percentage}%
            </Text>
          </View>
          <Text
            style={[
              styles.calStatus,
              {
                color:
                  percentage >= 100
                    ? Colors.danger
                    : percentage >= 80
                    ? Colors.warning
                    : Colors.success,
              },
            ]}
          >
            {percentage >= 100
              ? '🚫 تجاوزت حدك اليومي!'
              : percentage >= 80
              ? '⚠️ اقتربت من الحد!'
              : '✅ أنت في المسار الصحيح'}
          </Text>
        </View>

        {/* Fridge Location */}
        <View style={styles.locationCard}>
          <Text style={styles.cardTitle}>موقع البراد</Text>

          {user?.fridgeLocation ? (
            <View style={styles.locationSet}>
              <Text style={styles.locationIcon}>📍</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.locationName}>
                  {user.fridgeLocation.name}
                </Text>
                {distanceToFridge !== null && (
                  <Text
                    style={[
                      styles.distanceText,
                      {
                        color:
                          distanceToFridge <= 3 ? Colors.danger : Colors.success,
                      },
                    ]}
                  >
                    أنت على بعد {distanceToFridge} متر
                    {distanceToFridge <= 3 ? ' ⚠️ قريب جداً!' : ' ✅ بأمان'}
                  </Text>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.noLocationBox}>
              <Text style={styles.noLocationEmoji}>🏠</Text>
              <Text style={styles.noLocationText}>
                قف بجانب براد المنزل واضغط "تحديد الموقع"
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.setLocationBtn}
            onPress={setFridgeLocation}
          >
            <Text style={styles.setLocationBtnText}>
              📍 {user?.fridgeLocation ? 'تحديث موقع البراد' : 'تحديد موقع البراد'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Alert Settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.cardTitle}>إعدادات التنبيه</Text>

          {[
            {
              label: 'التنبيه عند اقتراب أوقات الوجبات',
              desc: 'تنبيه عند الاقتراب من البراد خارج أوقات الوجبات',
              value: true,
            },
            {
              label: 'التنبيه عند تجاوز 80% من السعرات',
              desc: 'إرسال تحذير مبكر عند الاقتراب من الحد',
              value: percentage >= 80,
            },
            {
              label: 'اقتراح بديل صحي',
              desc: 'اقتراح طعام صحي بدلاً من الأكل غير المجدي',
              value: true,
            },
          ].map((setting, i) => (
            <View key={i} style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingLabel}>{setting.label}</Text>
                <Text style={styles.settingDesc}>{setting.desc}</Text>
              </View>
              <Switch
                value={setting.value}
                trackColor={{ false: Colors.darkElevated, true: Colors.primary + '80' }}
                thumbColor={setting.value ? Colors.primary : Colors.textSecondary}
              />
            </View>
          ))}
        </View>

        {/* Test Button */}
        <View style={styles.testSection}>
          <TouchableOpacity style={styles.testBtn} onPress={testAlert}>
            <Text style={styles.testBtnText}>🧪 اختبر التنبيه الآن</Text>
          </TouchableOpacity>
          <Text style={styles.testHint}>
            اضغط لرؤية كيف يبدو التنبيه عند اقترابك من البراد
          </Text>
        </View>

        {/* How it works */}
        <View style={styles.howItWorks}>
          <Text style={styles.cardTitle}>كيف يعمل النظام؟</Text>
          {[
            {
              step: '1',
              title: 'تحديد الموقع',
              desc: 'قف بجانب براد المنزل وحدد موقعه',
            },
            {
              step: '2',
              title: 'المراقبة الذكية',
              desc: 'التطبيق يراقب موقعك باستمرار',
            },
            {
              step: '3',
              title: 'التنبيه الفوري',
              desc: 'عند اقترابك من البراد تصلك رسالة تحذيرية',
            },
            {
              step: '4',
              title: 'البديل الصحي',
              desc: 'يقترح عليك خياراً صحياً بدلاً من الأكل',
            },
          ].map((step) => (
            <View key={step.step} style={styles.stepItem}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{step.step}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <FridgeAlertModal
        visible={alertModalVisible}
        onClose={() => setAlertModalVisible(false)}
        caloriesConsumed={todayStats.caloriesConsumed}
        dailyGoal={calGoal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark },
  header: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.black,
    textAlign: 'right',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'right',
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: Colors.darkBorder,
    gap: 14,
  },
  statusEmoji: { fontSize: 36 },
  statusTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 2,
  },
  statusDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  calCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'right',
    marginBottom: 14,
  },
  calProgress: {
    height: 10,
    backgroundColor: Colors.darkElevated,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  calFill: {
    height: 10,
    borderRadius: 5,
  },
  calInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  calConsumed: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  calPercent: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  calStatus: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    marginTop: 4,
  },
  locationCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  locationSet: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  locationIcon: { fontSize: 24 },
  locationName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    textAlign: 'right',
    marginBottom: 2,
  },
  distanceText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    textAlign: 'right',
  },
  noLocationBox: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 14,
  },
  noLocationEmoji: { fontSize: 40, marginBottom: 8 },
  noLocationText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'center',
  },
  setLocationBtn: {
    backgroundColor: Colors.danger + '20',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.danger + '40',
  },
  setLocationBtnText: {
    color: Colors.danger,
    fontWeight: Typography.semibold,
    fontSize: Typography.sm,
  },
  settingsCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
    gap: 12,
  },
  settingLeft: { flex: 1 },
  settingLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    textAlign: 'right',
    marginBottom: 2,
  },
  settingDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
  testSection: {
    marginHorizontal: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  testBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
    paddingHorizontal: 40,
    marginBottom: 8,
  },
  testBtnText: {
    color: '#FFF',
    fontWeight: Typography.bold,
    fontSize: Typography.base,
  },
  testHint: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
  howItWorks: {
    marginHorizontal: 16,
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: '#FFF',
    fontWeight: Typography.bold,
    fontSize: Typography.sm,
  },
  stepTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'right',
    marginBottom: 2,
  },
  stepDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
    textAlign: 'right',
  },
});
