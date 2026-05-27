import React from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

// Background tasks only run on native platforms
if (Platform.OS !== 'web') {
  const TaskManager = require('expo-task-manager');
  const { TASK_NAMES } = require('./src/utils/constants');
  TaskManager.defineTask(TASK_NAMES.BACKGROUND_LOCATION, async ({ data, error }: any) => {
    if (error) { console.error('Background location error:', error); return; }
    if (data) { const { locations } = data; console.log('BG location:', locations); }
  });
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
