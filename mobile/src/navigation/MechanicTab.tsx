import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Icons
import HomeMechActive from "../../assets/icons/homeMechActive.svg";
import HomeInactive from "../../assets/icons/homeInactive.svg";
import ReservationActice from "../../assets/icons/reservationActive.svg";
import ReservationInactive from "../../assets/icons/reservationInactive.svg";
import HistoryInactive from "../../assets/icons/historyInactive.svg";
import HistoryMechActive from "../../assets/icons/historyMechActive.svg";
import ProfileInactive from "../../assets/icons/profileInactive.svg";
import ProfileMechActice from "../../assets/icons/profileMechActive.svg";

import MechanicHome from "../screens/mechanic/MechanicHome";
import MechanicHistory from "../screens/mechanic/MechanicHistory";
import MechanicReservation from "../screens/mechanic/MechanicReservation";
import MechanicProfile from "../screens/mechanic/MechanicProfile";


import navigationStyle, { MechtabBarColors } from "./navigationStyle";

import { getFocusedRouteNameFromRoute } from "@react-navigation/native";
import ForgotPassword from "../screens/mechanic/ForgotPassword";
import Otp from "../screens/auth/Otp";
import NewPassword from "../screens/mechanic/NewPassword";
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();


const Profile = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MechanicProfile" component={MechanicProfile} />
    <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
    <Stack.Screen name="Otp" component={Otp} />
    <Stack.Screen name="NewPassword" component={NewPassword} />
    
  </Stack.Navigator>
);

const MechanicTab = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: navigationStyle.mechNavigation,
        tabBarActiveTintColor: MechtabBarColors.active,
        tabBarInactiveTintColor: MechtabBarColors.inactive,
      }}
    >
      
      <Tab.Screen
        name="Home"
        component={MechanicHome}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? "";
          const hideOnScreens = [
            "CustomerLocation",
            "CustomerServiceStatus",
            "CustomerService",
            "CustomerBooking",
            "CustomerBookingConfirmation",
            "CustomerBookingPayment",
            "CustomerBookingStatus"
          ];

          if (hideOnScreens.includes(routeName)) {
            return { tabBarStyle: { display: "none" } };
          }

          return {
            tabBarIcon: ({ focused, color, size }) =>
              focused ? (
                <HomeMechActive width={size} height={size} fill={color} />
              ) : (
                <HomeInactive width={size} height={size} fill={color} />
              ),
          };
        }}
      />

      <Tab.Screen
        name="Appointment"
        component={MechanicReservation}
        options={{
          tabBarIcon: ({ focused, color, size }) =>
            focused ? (
              <ReservationActice width={size} height={size} fill={color} />
            ) : (
              <ReservationInactive width={size} height={size} fill={color} />
            ),
        }}
      />

      <Tab.Screen
        name="History"
        component={MechanicHistory}
        // component={CustomerHistory}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? "";
          const hideOnScreens = [
            "CustomerLocation",
            "CustomerCheckingStatus",
            "CustomerPending"
          ];

          if (hideOnScreens.includes(routeName)) {
            return { tabBarStyle: { display: "none" } };
          }

          return {
            tabBarIcon: ({ focused, color, size }) =>
              focused ? (
                <HistoryMechActive width={size} height={size} fill={color} />
              ) : (
                <HistoryInactive width={size} height={size} fill={color} />
              ),
          };
        }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
      options={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? "";
        const hideOnScreens = [
          "ForgotPassword",
          "Otp",
          "NewPassword",
        ];

        if (hideOnScreens.includes(routeName)) {
          return { tabBarStyle: { display: "none" } };
        }

        return {
          tabBarIcon: ({ focused, color, size }) =>
            focused ? (
              <ProfileMechActice width={size} height={size} fill={color} />
            ) : (
              <ProfileInactive width={size} height={size} fill={color} />
            ),
        };
      }}
      />

    </Tab.Navigator>
  );
};

export default MechanicTab;
