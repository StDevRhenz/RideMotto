import React, { useEffect, useState,  } from "react";
import {
  View,
  ActivityIndicator,
} from 'react-native';

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { RootStackParams } from "./navigation.type";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserSession} from "../utils/authStorage";

// Auth Screens
import Login from "../screens/auth/Login";
import Registration from "../screens/auth/Registration";
import ForgotPassword from "../screens/auth/ForgotPassword";
import Otp from "../screens/auth/Otp";

// Customer Screens
import CustomerTab from "./CustomerTab";
import CustomerLocation from "../screens/customer/LocateLocation/CustomerLocation";

// Mechanic Screens
import MechanicTab from "./MechanicTab";
import NewPassword from "../screens/auth/NewPassword";

const Stack = createNativeStackNavigator<RootStackParams>();

export default function AppNavigator() {
  const [loading, setLoading] = useState(true);
  const [userSession, setUserSession] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    //initial Starting point of the app.
    const init = async () => {
      try {
        const session = await getUserSession();
        if (session && session.token) {
          setUserSession(session);
        }
      } catch (error) {
        console.error("Error fetching session:", error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  if(loading){
    return(
      <View>
        <ActivityIndicator size="large"/>
      </View>
    );
  }

  const initialRoute = !userSession
  ? "Login"
  : userSession.role === "mechanic"
  ? "MechanicTab"
  : "CustomerTab";

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        {/* Auth Stack */}
        <Stack.Screen 
        name="Login" 
        component={Login}
        />

        <Stack.Screen 
        name="Registration" 
        component={Registration}
        />

        <Stack.Screen 
        name="ForgotPassword"
        component={ForgotPassword} />

        <Stack.Screen
        name="Otp"
        component={Otp}
        />

        <Stack.Screen
        name="NewPassword"
        component={NewPassword}
        />

        {/* Main Tabs */}
        {/* For if else Depende sa ipapasa ng backend wag muna gagalawin */}
        <Stack.Screen 
        name="CustomerTab"
        component={CustomerTab}
        />

        <Stack.Screen 
        name="MechanicTab" 
        component={MechanicTab}
        />

        {/* Customer Location*/}
        <Stack.Screen 
        name="CustomerLocation" 
        component={CustomerLocation} />
      
      
      </Stack.Navigator>
    </NavigationContainer>
  );
}
