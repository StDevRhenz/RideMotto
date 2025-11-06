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


// Mechanic Screens
import MechanicTab from "./MechanicTab";
import CustomerTabs from "./CustomerTabs";

//Splash Screen
import SplashScreen from "../screens/component/splashScreen"; 

const Stack = createNativeStackNavigator<RootStackParams>();

export default function AppNavigator() {
  const [loading, setLoading] = useState(true);
  const [userSession, setUserSession] = useState<Record<string, string> | null>(null);
  const [showSplash, setShowSplash] = useState(true);

  //WAG NYO BUBURAHIN TO MGA REAL NINJAS
  useEffect(() => {
    const init = async () => {
      try {
        const session = await getUserSession();

        if (session && session.token) {
          const valid = await verifyTokenRequest(session.token);

          if (valid) {
            console.log("Token is valid");
            setUserSession(session);
          } else {
            console.log("Token expired, trying refresh...");

            const refreshData = { refreshToken: session.refreshToken };
            const newTokens = await refreshTokenRequest(refreshData);

            if (newTokens?.accessToken) {
              const updatedSession = {
                ...session,
                token: newTokens.accessToken,
              };

              await saveUserSession(updatedSession);
              setUserSession(updatedSession);
              console.log("Token refreshed successfully");
            } else {
              console.log("Refresh failed, logging out...");
              await removeUserSession();
              setUserSession(null);
            }
          }
        } else {
          console.log("No session found.");
          setUserSession(null);
        }
      } catch (error) {
        console.error("Error verifying or refreshing token:", error);
        await removeUserSession();
        setUserSession(null);
      } finally {
        setTimeout(() => {
          setLoading(false);
          setShowSplash(false);
        }, 1000 //1 sec palitan nalang
      );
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

  const initialRoute = !userSession
  ? "Login"
  : userSession.role === "mechanic"
  ? "MechanicTab"
  : "CustomerTabs";

  return (
    <NavigationContainer>
      <Stack.Navigator
      initialRouteName={initialRoute}
        // initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >

        {/* ✔ */}
        {/* Auth Stack */}
        <Stack.Screen 
        name="Login" 
        component={Login}
        />
        
        {/* ✔ */}
        <Stack.Screen 
        name="Registration" 
        component={Registration}
        />

        {/* ✔ */}
        <Stack.Screen 
        name="ForgotPassword"
        component={ForgotPassword} />

        {/* ✔ */}
        <Stack.Screen
        name="Otp"
        component={Otp}
        />

        {/* ✔ */}
        <Stack.Screen
        name="NewPassword"
        component={NewPassword}
        />

        {/* Main Tabs */}
        {/* For if else Depende sa ipapasa ng backend wag muna gagalawin */}
        {/* ✔ */}
        <Stack.Screen 
        name="CustomerTabs"
        component={CustomerTabs}
        />

        <Stack.Screen 
        name="MechanicTab" 
        component={MechanicTab}
        />
      
      </Stack.Navigator>
    </NavigationContainer>
  );
}
