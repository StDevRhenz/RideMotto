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

// Customer Screens
import CustomerStackNav from "./CustomerTabs";

// Mechanic Screens
import MechanicTab from "./MechanicTab";
import CustomerTabs from "./CustomerTabs";

const Stack = createNativeStackNavigator<RootStackParams>();

export default function AppNavigator() {
  const [loading, setLoading] = useState(true);
  const [userSession, setUserSession] = useState<Record<string, string> | null>(null);
  
  //WAG NYO BUBURAHIN TO MGA REAL NINJAS
  // useEffect(() => {
  //   const init = async () => {
  //     try {
  //       const session = await getUserSession();

  //       if (session && session.token) {
  //         const valid = await verifyTokenRequest(session.token);

  //         if (valid) {
  //           console.log("Token is valid");
  //           setUserSession(session);
  //         } else {
  //           console.log("Token expired, trying refresh...");

  //           const refreshData = { refreshToken: session.refreshToken };
  //           const newTokens = await refreshTokenRequest(refreshData);

  //           if (newTokens?.accessToken) {
  //             const updatedSession = {
  //               ...session,
  //               token: newTokens.accessToken,
  //             };

  //             await saveUserSession(updatedSession);
  //             setUserSession(updatedSession);
  //             console.log("Token refreshed successfully");
  //           } else {
  //             console.log("Refresh failed, logging out...");
  //             await removeUserSession();
  //             setUserSession(null);
  //           }
  //         }
  //       } else {
  //         console.log("No session found.");
  //         setUserSession(null);
  //       }
  //     } catch (error) {
  //       console.error("Error verifying or refreshing token:", error);
  //       await removeUserSession();
  //       setUserSession(null);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   init();
  // }, []);

  // if(loading){
  //   return(
  //     <View>
  //       <ActivityIndicator size="large"/>
  //     </View>
  //   );
  // }

  // const initialRoute = !userSession
  // ? "Login"
  // : userSession.role === "mechanic"
  // ? "MechanicTab"
  // : "CustomerTabs";

  return (
    <NavigationContainer>
      <Stack.Navigator
      // initialRouteName={initialRoute}
        initialRouteName="Login"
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
