import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoriteProvider } from './src/context/FavoriteContext';
import { CurrentHandbagProvider } from './src/context/CurrentHandbagContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <FavoriteProvider>
        <CurrentHandbagProvider>
          <View style={{ flex: 1 }}>
            <RootNavigator />
          </View>
        </CurrentHandbagProvider>
        <StatusBar style="dark" />
      </FavoriteProvider>
    </SafeAreaProvider>
  );
}
