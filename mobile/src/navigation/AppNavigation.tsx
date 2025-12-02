import React, { useEffect, useState,  } from "react";
import {
  View,
  ActivityIndicator,
} from 'react-native';

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { RootStackParams } from "./navigation.type";
import { getUserSession, removeUserSession, saveUserSession} from "../utils/authStorage";
import { verifyTokenRequest, refreshTokenRequest} from "../services/authService";

// Auth Screens
import Login from "../screens/auth/Login";
import Registration from "../screens/auth/Registration";
import ForgotPassword from "../screens/auth/ForgotPassword";
import Otp from "../screens/auth/Otp";
import NewPassword from "../screens/auth/NewPassword";
import { useAuthStore } from '../store/useAuthStore';

// Mechanic Screens
import MechanicTab from "./MechanicTab";
import CustomerTabs from "./CustomerTabs";

//Splash Screen
import SplashScreen from "../screens/component/splashScreen"; 

const Stack = createNativeStackNavigator<RootStackParams>();

export default function AppNavigator() {
  
  // const [userSession, setUserSession] = useState<Record<string, string> | null>(null);

  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const logoutStore = useAuthStore(state => state.logout);
  
  
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(true);

  //WAG NYO BUBURAHIN TO MGA REAL NINJAS
  useEffect(() => {
    const init = async () => {
      try {
        if (user && user.token) {
          const valid = await verifyTokenRequest(user.token);

          if (valid) {
            console.log("Token is valid");
          } else {
            console.log("Token expired, refreshing...");
            if (!user?.refreshToken) {
              return logoutStore();
            }
            const refreshData = { refreshToken: user.refreshToken };
            const newTokens = await refreshTokenRequest(refreshData);

            if (newTokens?.accessToken) {
              setUser({ ...user, token: newTokens.accessToken });
              console.log("Token refreshed successfully");
            } else {
              console.log("Refresh failed, logging out...");
              logoutStore();
            }
          }
        } else {
          console.log("No session found");
          logoutStore();
        }
      } catch (error) {
        console.error("Error during app init:", error);
        logoutStore();
      } finally {
        setTimeout(() => {
          setLoading(false);
          setShowSplash(false);
        }, 1000);
      }
    };

    init();
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2F388A" />
      </View>
    );
  }
  return (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      
      {/* Auth Screens */}
      {!user ? (
        <>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Registration" component={Registration} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="Otp" component={Otp} />
        <Stack.Screen name="NewPassword" component={NewPassword} />
        </>
      ) : (
        <>
          {/* Main Tabs */}
          {user.role === 'mechanic' ? (
            <Stack.Screen name="MechanicTab" component={MechanicTab} />
          ) : (
            <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
          )}
        </>
      )}

      {/* <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
      <Stack.Screen name="Otp" component={Otp} />
      <Stack.Screen name="NewPassword" component={NewPassword} /> */}
      
    </Stack.Navigator>
  </NavigationContainer>
  );
}
