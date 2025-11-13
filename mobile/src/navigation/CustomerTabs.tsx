import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Parent Screens (Tabs)
import CustomerHome from "../screens/customer/CustomerHome";
import CustomerProfile from "../screens/customer/CustomerProfile";
import CustomerHistory from "../screens/customer/CustomerHistory";

// Screens inside Home stack
import CustomerLocation from "../screens/customer/LocateLocation/CustomerLocation";
import CustomerServiceStatus from "../screens/customer/LocateLocation/CustomerServiceStatus";
import CustomerService from "../screens/customer/CustomerService/CustomerService";
import CustomerBooking from "../screens/customer/CustomerService/CustomerBooking";

//Screens inside History
import CustomerCheckingStatus from "../screens/customer/CustomerCheckingStatus"
import CustomerPending from "../screens/customer/CustomerPending";

// Payment Steps
import CustomerBookingConfirmation from "../screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingConfirmation";
import CustomerBookingPayment from "../screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingPayment";
import CustomerBookingStatus from "../screens/customer/CustomerService/CustomerBookingProcess/CustomerBookingStatus";

// Icons
import HomeActive from "../../assets/icons/homeActive.svg";
import HomeInactive from "../../assets/icons/homeInactive.svg";
import HistoryActive from "../../assets/icons/historyActive.svg";
import HistoryInactive from "../../assets/icons/historyInactive.svg";
import ProfileActive from "../../assets/icons/profileActive.svg";
import ProfileInactive from "../../assets/icons/profileInactive.svg";

import navigationStyle, { tabBarColors } from "./navigationStyle";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Hidden bottom tabs for payment steps
const PaymentTabnavigator = () => (
  <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}>
    <Tab.Screen name="BookingConfirmation" component={CustomerBookingConfirmation} />
    <Tab.Screen name="CustomerBookingPayment" component={CustomerBookingPayment} />
    <Tab.Screen name="CustomerBookingStatus" component={CustomerBookingStatus} />
  </Tab.Navigator>
);

// Stack inside Home tab
const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerHomeMain" component={CustomerHome} />
    <Stack.Screen name="CustomerLocation" component={CustomerLocation} />
    <Stack.Screen name="CustomerServiceStatus" component={CustomerServiceStatus} />
    <Stack.Screen name="CustomerBooking" component={CustomerBooking} />
    <Stack.Screen name="CustomerService" component={CustomerService} />
    <Stack.Screen name="PaymentTabnavigator" component={PaymentTabnavigator} />
  </Stack.Navigator>
);

const History = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name= "CustomerLocation" component={CustomerHistory} />
    <Stack.Screen name="CustomerCheckingStatus" component={CustomerCheckingStatus} />
    <Stack.Screen name="CustomerPending" component={CustomerPending} />

  </Stack.Navigator>
);

import { getFocusedRouteNameFromRoute } from "@react-navigation/native";


// Main Bottom Tabs
const CustomerTabs = () => (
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
      component={HomeStack}
      options={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? "";
        const hideOnScreens = [
          "CustomerLocation",
          "CustomerServiceStatus",
          "CustomerService",
          "CustomerBooking",
          "PaymentTabnavigator",
          "BookingConfirmation",
          "CustomerBookingPayment",
          "CustomerBookingStatus"
        ];

        if (hideOnScreens.includes(routeName)) {
          return { tabBarStyle: { display: "none" } };
        }

        return {
          tabBarIcon: ({ focused, color, size }) =>
            focused ? (
              <HomeActive width={size} height={size} fill={color} />
            ) : (
              <HomeInactive width={size} height={size} fill={color} />
            ),
        };
      }}
    />


    <Tab.Screen
      name="History"
      component={History}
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
              <HomeActive width={size} height={size} fill={color} />
            ) : (
              <HomeInactive width={size} height={size} fill={color} />
            ),
        };
      }}
    />


    <Tab.Screen
      name="Profile"
      component={CustomerProfile}
      options={{
        tabBarIcon: ({ focused, color, size }) =>
          focused ? (
            <ProfileActive width={size} height={size} fill={color} />
          ) : (
            <ProfileInactive width={size} height={size} fill={color} />
          ),
      }}
    />

    
  </Tab.Navigator>
);

export default CustomerTabs;
