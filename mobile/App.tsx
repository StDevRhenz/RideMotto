import React, { useEffect } from "react";
import {SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigation';
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {

  //clean Cache for clear local storage
  // useEffect(() => {
  //   AsyncStorage.clear();
  // }, []);

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: "#2F398A"}}>
      <SafeAreaProvider>
        <AppNavigator/>
      </SafeAreaProvider>
    </SafeAreaView>

  );
}