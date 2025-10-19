import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import CustomerHome from "../screens/customer/CustomerHome";
import CustomerProfile from "../screens/customer/CustomerProfile";
import CustomerHistory from "../screens/customer/CustomerHistory";

//icons
import HomeActive from "../../assets/icons/homeActive.svg";
import HomeInactive from "../../assets/icons/homeInactive.svg";

import HistoryActive from "../../assets/icons/historyActive.svg";
import HistoryInactive from "../../assets/icons/historyInactive.svg";

import ProfileActive from "../../assets/icons/profileActive.svg";
import ProfileInactive from "../../assets/icons/profileInactive.svg";

import navigationStyle, { tabBarColors } from "./navigationStyle";

const Tab = createBottomTabNavigator();

const CustomerTab = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: navigationStyle.navigation,
        tabBarActiveTintColor: tabBarColors.active,
        tabBarInactiveTintColor: tabBarColors.inactive,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={CustomerHome}
        options={{
          tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) =>
            focused ? (
              <HomeActive width={size} height={size} fill={color} />
            ) : (
              <HomeInactive width={size} height={size} fill={color} />
            ),
        }}
      />

      <Tab.Screen 
        name="History" 
        component={CustomerHistory}
        options={{
          tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) =>
            focused ? (
              <HistoryActive width={size} height={size} fill={color} />
            ) : (
              <HistoryInactive width={size} height={size} fill={color} />
            ),
        }}
      />

      <Tab.Screen 
        name="Profile" 
        component={CustomerProfile} 
        options={{
          tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) =>
            focused ? (
              <ProfileActive width={size} height={size} fill={color} />
            ) : (
              <ProfileInactive width={size} height={size} fill={color} />
            ),
        }}
      />
    </Tab.Navigator>
  );
};

export default CustomerTab;
