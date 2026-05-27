import { Platform } from 'react-native';
import { calculateDistance } from '../utils/calculations';
import { GeoLocation } from '../types';

const isWeb = Platform.OS === 'web';
const Location: any = isWeb ? {
  requestForegroundPermissionsAsync: async () => ({ status: 'granted' }),
  requestBackgroundPermissionsAsync: async () => ({ status: 'granted' }),
  getForegroundPermissionsAsync: async () => ({ status: 'granted' }),
  getBackgroundPermissionsAsync: async () => ({ status: 'granted' }),
  getCurrentPositionAsync: async () => ({ coords: { latitude: 24.7136, longitude: 46.6753 } }),
  watchPositionAsync: async (_opts: any, cb: any) => {
    cb({ coords: { latitude: 24.7136, longitude: 46.6753 } });
    return { remove: () => {} };
  },
  startLocationUpdatesAsync: async () => {},
  stopLocationUpdatesAsync: async () => {},
  hasStartedLocationUpdatesAsync: async () => false,
  geocodeAsync: async () => [],
  reverseGeocodeAsync: async () => [{ name: 'موقعي', street: '', city: 'الرياض' }],
  Accuracy: { High: 4, Highest: 6, Balanced: 3 },
} : require('expo-location');

const TaskManager: any = isWeb ? {
  isTaskRegisteredAsync: async () => false,
} : require('expo-task-manager');

const TASK_NAMES = { BACKGROUND_LOCATION: 'BACKGROUND_LOCATION_TASK' };

class LocationService {
  private watchSubscription: Location.LocationSubscription | null = null;

  async requestPermissions(): Promise<boolean> {
    const { status: foreground } =
      await Location.requestForegroundPermissionsAsync();
    if (foreground !== 'granted') return false;

    const { status: background } =
      await Location.requestBackgroundPermissionsAsync();
    return background === 'granted';
  }

  async getCurrentLocation(): Promise<Location.LocationObject | null> {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') return null;

    return await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
  }

  async startWatchingLocation(
    onLocationUpdate: (location: Location.LocationObject) => void
  ): Promise<void> {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') return;

    this.watchSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,
        distanceInterval: 5,
      },
      onLocationUpdate
    );
  }

  stopWatchingLocation(): void {
    if (this.watchSubscription) {
      this.watchSubscription.remove();
      this.watchSubscription = null;
    }
  }

  async startBackgroundLocationTask(): Promise<void> {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(
      TASK_NAMES.BACKGROUND_LOCATION
    );
    if (!isRegistered) return;

    const { status } = await Location.getBackgroundPermissionsAsync();
    if (status !== 'granted') return;

    await Location.startLocationUpdatesAsync(TASK_NAMES.BACKGROUND_LOCATION, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 30000,
      distanceInterval: 10,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'FitGuardian نشط',
        notificationBody: 'تتبع موقعك للتنبيهات الذكية',
        notificationColor: '#FF6B35',
      },
    });
  }

  async stopBackgroundLocationTask(): Promise<void> {
    const isStarted = await Location.hasStartedLocationUpdatesAsync(
      TASK_NAMES.BACKGROUND_LOCATION
    ).catch(() => false);
    if (isStarted) {
      await Location.stopLocationUpdatesAsync(TASK_NAMES.BACKGROUND_LOCATION);
    }
  }

  isNearLocation(
    userLat: number,
    userLon: number,
    target: GeoLocation
  ): boolean {
    const distance = calculateDistance(
      userLat,
      userLon,
      target.latitude,
      target.longitude
    );
    return distance <= target.radius;
  }

  async geocodeAddress(address: string): Promise<GeoLocation | null> {
    const results = await Location.geocodeAsync(address);
    if (results.length === 0) return null;
    return {
      latitude: results[0].latitude,
      longitude: results[0].longitude,
      radius: 100,
      name: address,
    };
  }

  async reverseGeocode(
    lat: number,
    lon: number
  ): Promise<string> {
    const results = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lon,
    });
    if (results.length === 0) return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    const r = results[0];
    return [r.name, r.street, r.city].filter(Boolean).join(', ');
  }
}

export default new LocationService();
