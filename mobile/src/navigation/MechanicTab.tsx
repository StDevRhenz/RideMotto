import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import MechanicHome from "../screens/mechanic/MechanicHome";
import MechanicHistory from "../screens/mechanic/MechanicHistory";
import MechanicReservation from "../screens/mechanic/MechanicReservation";
import MechanicProfile from "../screens/mechanic/MechanicProfile";

const Tab = createBottomTabNavigator();

const MechanicTab = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      
      <Tab.Screen 
      name="Home" 
      component={MechanicHome} />

      <Tab.Screen 
      name="Reservation" 
      component={MechanicReservation} />

      <Tab.Screen 
      name="History"
      component={MechanicHistory} />

      <Tab.Screen 
      name="Profile" 
      component={MechanicProfile} />

    </Tab.Navigator>
  );
};

export default MechanicTab;
