import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Parent Screens (Tabs)
import CustomerHome from "../screens/customer/CustomerHome";
import CustomerProfile from "../screens/customer/CustomerProfile";
import CustomerHistory from "../screens/customer/CustomerHistory";

// Child Screens
import CustomerLocation from "../screens/customer/LocateLocation/CustomerLocation";
import CustomerServiceStatus from "../screens/customer/LocateLocation/CustomerServiceStatus";

import CustomerService from "../screens/customer/CustomerService/CustomerService";
import CustomerBooking from "../screens/customer/CustomerService/CustomerBooking";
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

const PaymentTabnavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: { display: "none" }, //itago ko na
    }}
  >
    <Tab.Screen
      name="BookingConfirmation"
      component={CustomerBookingConfirmation}
      options={{
        tabBarLabel: "Step 1",
        tabBarIcon: ({ color, size }) => (
          <HomeActive width={size} height={size} fill={color} />
        ),
      }}
    />
    <Tab.Screen
      name="CustomerBookingPayment"
      component={CustomerBookingPayment}
      options={{
        tabBarLabel: "Step 2",
        tabBarIcon: ({ color, size }) => (
          <HomeActive width={size} height={size} fill={color} />
        ),
      }}
    />
    <Tab.Screen
      name="CustomerBookingStatus"
      component={CustomerBookingStatus}
      options={{
        tabBarLabel: "Step 3",
        tabBarIcon: ({ color, size }) => (
          <HomeActive width={size} height={size} fill={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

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
      component={CustomerHome}
      options={{
        tabBarIcon: ({ focused, color, size }) =>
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
        tabBarIcon: ({ focused, color, size }) =>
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

const CustomerStackNav = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
    <Stack.Screen name="CustomerLocation" component={CustomerLocation} />
    <Stack.Screen name="CustomerServiceStatus" component={CustomerServiceStatus} />
    <Stack.Screen name="CustomerService" component={CustomerService} />
    <Stack.Screen name="CustomerBooking" component={CustomerBooking} />
    <Stack.Screen name="PaymentTabnavigator" component={PaymentTabnavigator} />
  </Stack.Navigator>
);

export default CustomerStackNav;
