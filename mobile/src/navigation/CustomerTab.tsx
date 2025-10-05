import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import CustomerHome from "../screens/customer/CustomerHome";
import CustomerProfile from "../screens/customer/CustomerProfile";
import CustomerHistory from "../screens/customer/CustomerHistory";

const Tab = createBottomTabNavigator();

const CustomerTab = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen 
      name="Home" 
      component={CustomerHome} />

      <Tab.Screen 
      name="History" 
      component={CustomerHistory} />

      <Tab.Screen 
      name="Profile" 
      component={CustomerProfile} />

    </Tab.Navigator>
  );
};

export default CustomerTab;
