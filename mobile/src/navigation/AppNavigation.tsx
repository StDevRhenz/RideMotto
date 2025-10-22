import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { RootStackParams } from "./navigation.type";

// Auth Screens
import Login from "../screens/auth/Login";
import Registration from "../screens/auth/Registration";
import ForgotPassword from "../screens/auth/ForgotPassword";
import Passcode from "../screens/auth/Passcode";

// Customer Screens
import CustomerTab from "./CustomerTab";
import CustomerLocation from "../screens/customer/LocateLocation/CustomerLocation";

// Mechanic Screens
import MechanicTab from "./MechanicTab";

const Stack = createNativeStackNavigator<RootStackParams>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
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
        name="Passcode"
        component={Passcode}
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
