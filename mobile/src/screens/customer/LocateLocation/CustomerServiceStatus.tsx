// #2 eto na ung part if Service Completed or Failed

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  BackHandler,
} from "react-native";
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRoute, RouteProp } from '@react-navigation/native';
import Check from "../../../../assets/icons/check.svg";
import LogoRider from "../../../../assets/logo/logoRider.svg";
import Rectangle from "../../../../assets/icons/topRec.png";
import { useAuthStore } from '../../../store/useAuthStore';



const CustomerServiceStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerServiceStatus'>>();
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);

  console.log(route.params);
  // Accessing the parameters passed from CustomerLocation
  const { tracking_id, payment_method, payment_status, mechanic_name, rescue_fee } = route.params;

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );

  const serviceCompleted = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <Image
        source={Rectangle}
        style={{ width: '100%', height: 50 }}
        resizeMode="cover"
      />


      <View style={styles.container}>
        <View style={styles.cardCenter}>
          <Check width={100} height={60} style={{ marginBottom: 20 }} />
          <View style={[styles.rowCenter, { marginBottom: 15 }]}>
            <Text style={styles.cardTitle}>Service Completed</Text>
          </View>
          <Text style={[styles.cardSubtitle, { marginTop: 0 }]}>
            Your vehicle is ready to go
          </Text>
        </View>

        {/* Mechanic Details */}
        <View style={styles.card}>
          <View style={styles.rowCenter}>
            <LogoRider width={50} height={50} />
            <View style={styles.mechanicDetails}>
              <Text style={styles.cardTitle}>{mechanic_name}</Text>
              <Text style={styles.cardSubtitle}>617 MotorParts & Accessories</Text>
              {/* Add more mechanic details if needed */}
            </View>
          </View>
        </View>

        {/* Service Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Service Summary</Text>
          <View style={styles.rowSpace}>
            <View style={styles.rowCenter}>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.cardSubtitle}>Customer Name</Text>
                <Text style={styles.userinfo}>{user?.userName}</Text>
              </View>
            </View>
          </View>
          <View style={styles.rowCenter}>
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.cardSubtitle}>Payment Method</Text>
              <Text style={styles.userinfo}>{payment_method}</Text>
            </View>
          </View>
          <View style={styles.rowCenter}>
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.cardSubtitle}>Rescue Fee</Text>
              <Text style={styles.userinfo}>₱{rescue_fee}</Text>
            </View>
          </View>
        </View>

        {/* Complete Button */}
        <TouchableOpacity style={styles.completeButton} onPress={serviceCompleted}>
          <Text style={styles.completeButtonText}>Completed</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};


export default CustomerServiceStatus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f0f0f0",
  },
  cardCenter: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 15,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowSpace: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  mechanicDetails: {
    marginLeft: 15,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    // marginLeft: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  userinfo:{
    fontSize: 14,
    color: "#000000ff",
    marginTop: 2,
    fontWeight: "bold",
  },
  completeButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#2F398A",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
