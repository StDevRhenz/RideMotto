import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import MechanicHome from "../screens/mechanic/MechanicHome";

const Tab = createBottomTabNavigator();

const MechanicTab = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      
      <Tab.Screen 
      name="Mechanic Home" 
      component={MechanicHome} />

    </Tab.Navigator>
  );
};

export default MechanicTab;
