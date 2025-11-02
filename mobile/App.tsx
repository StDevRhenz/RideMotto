import React from "react";
import {SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigation';
import { SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaView 
    style={{
      flex: 1, 
      backgroundColor: "#2F398A"
    }} 
    >
      <SafeAreaProvider>
        <AppNavigator/>
      </SafeAreaProvider>
    </SafeAreaView>

  );
}