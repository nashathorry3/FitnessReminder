import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import NutritionScreen from '../screens/Nutrition/NutritionScreen';
import WorkoutScreen from '../screens/Workout/WorkoutScreen';
import WaterScreen from '../screens/Water/WaterScreen';
import FridgeAlertScreen from '../screens/FridgeAlert/FridgeAlertScreen';
import GymTrackerScreen from '../screens/GymTracker/GymTrackerScreen';
import AICoachScreen from '../screens/AICoach/AICoachScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import { Colors } from '../theme/colors';
import { Typography } from '../theme/typography';

const Tab = createBottomTabNavigator();

interface TabIconProps {
  emoji: string;
  label: string;
  focused: boolean;
  badge?: number;
}

function TabIcon({ emoji, label, focused, badge }: TabIconProps) {
  return (
    <View style={styles.tabIconContainer}>
      <View
        style={[
          styles.tabIconBg,
          focused && styles.tabIconBgActive,
        ]}
      >
        <Text style={styles.tabEmoji}>{emoji}</Text>
        {badge !== undefined && badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.tabLabel,
          focused && styles.tabLabelActive,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="الرئيسية" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Nutrition"
        component={NutritionScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🍽️" label="التغذية" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Workout"
        component={WorkoutScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏋️" label="التمارين" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Water"
        component={WaterScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="💧" label="الماء" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="FridgeAlert"
        component={FridgeAlertScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🚨" label="البراد" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="GymTracker"
        component={GymTrackerScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📍" label="الصالة" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="AICoach"
        component={AICoachScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🤖" label="المدرب" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" label="حسابي" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.darkCard,
    borderTopColor: Colors.darkBorder,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
  },
  tabIconContainer: {
    alignItems: 'center',
    gap: 3,
  },
  tabIconBg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabIconBgActive: {
    backgroundColor: Colors.primary + '20',
  },
  tabEmoji: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.danger,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: Typography.bold,
  },
  tabLabel: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: Typography.bold,
  },
});
