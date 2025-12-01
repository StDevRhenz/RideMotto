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
// import CustomerViewSchedule from "../screens/customer/CustomerViewSchedule";

//Profile
import ForgotPassword from "../screens/customer/ForgotPassword";
import Otp from "../screens/auth/Otp";
import NewPassword from "../screens/customer/NewPassword";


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

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerHomeMain" component={CustomerHome} />
    <Stack.Screen name="CustomerLocation" component={CustomerLocation} />
    <Stack.Screen name="CustomerServiceStatus" component={CustomerServiceStatus} />
    <Stack.Screen name="CustomerBooking" component={CustomerBooking} />
    <Stack.Screen name="CustomerService" component={CustomerService} />
    <Stack.Screen name="CustomerBookingConfirmation" component={CustomerBookingConfirmation} />
    <Stack.Screen name="CustomerBookingPayment" component={CustomerBookingPayment} />
    <Stack.Screen name="CustomerBookingStatus" component={CustomerBookingStatus} />
  </Stack.Navigator>
);

const History = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerHistory" component={CustomerHistory} />
    <Stack.Screen name="CustomerLocation" component={CustomerLocation} />
    <Stack.Screen name="CustomerCheckingStatus" component={CustomerCheckingStatus} />
    <Stack.Screen name="CustomerPending" component={CustomerPending} />
    {/* <Stack.Screen name="CustomerViewSchedule" component={CustomerViewSchedule} /> */}
    
  </Stack.Navigator>
);


const Profile = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerProfile" component={CustomerProfile} />
    <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
    <Stack.Screen name="Otp" component={Otp} />
    <Stack.Screen name="NewPassword" component={NewPassword} />
    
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
          "CustomerPending",
          "CustomerViewSchedule"
        ];

        if (hideOnScreens.includes(routeName)) {
          return { tabBarStyle: { display: "none" } };
        }

        return {
          tabBarIcon: ({ focused, color, size }) =>
            focused ? (
              <HistoryActive width={size} height={size} fill={color} />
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
              <ProfileActive width={size} height={size} fill={color} />
            ) : (
              <ProfileInactive width={size} height={size} fill={color} />
            ),
        };
      }}
    />

    
  </Tab.Navigator>
);

export default CustomerTabs;
