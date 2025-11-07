// #1 eto start maghahanapan na ung dalawa or tatlong user => Staff || mechanic => Customer

import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BackButton from "../../../../assets/icons/backButton.svg";
import LogoRider from "../../../../assets/logo/logoRider.svg";

// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const CustomerLocation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [showInfo, setShowInfo] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [showAssistance, setShowAssistance] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

const toggleBottomInfo = () => {
  if (!showInfo) {
    setShowAssistance(true);
    fadeAnim.setValue(0);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          setShowAssistance(false);

          setShowInfo(true);
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }).start();
        });
      }, 2000);
    });

  } else {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 400,
      useNativeDriver: true,
    }).start(() => setShowInfo(false));
  }
};

const nextButton = () => {
  navigation.navigate("CustomerServiceStatus");
}

  return (
  <SafeAreaView style={styles.container}>
    {/*Back Button */}
    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
      <BackButton width={40} height={30} />
    </TouchableOpacity>

    {/* Pin Button */}
    <TouchableOpacity style={styles.pinLocation} onPress={toggleBottomInfo}>
      <Text style={styles.pinText}>Pin this Location</Text>
    </TouchableOpacity>

    {/* Bottom Sliding Info */}
    {showInfo && (
      <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.infoTitle}>Help is on the road — sit tight!</Text>
        <Text style={styles.infoSubtitle}>
          Almost there! Your mechanic is just around the corner.
        </Text>

        <View style={styles.mechanicRow}>
          <View style={styles.mechanicDetails}>
            <Text style={styles.mechanicName}>Lorena Sanchez</Text>
            <Text style={styles.mechanicShop}>617 MotorParts & Accessories</Text>
            <Text style={styles.mechanicPhone}>09123456789</Text>
          </View>
          <LogoRider style={styles.logo} />
        </View>

        {/* Cancel Emergency Button */}
        <TouchableOpacity style={styles.cancelButton} onPress={toggleBottomInfo}>
          <Text style={styles.cancelText}>Cancel Emergency</Text>
        </TouchableOpacity>

        {/* for testing button next status */}
        <TouchableOpacity style={styles.nextButton} onPress={nextButton}>
          <Text style={styles.cancelText}>Next (testing Status Only)</Text>
        </TouchableOpacity>
      </Animated.View>
    )}

    {/* Assistance Overlay */}
    {showAssistance && (
      <Animated.View style={[styles.assistanceOverlay, { opacity: fadeAnim }]}>
        <View style={styles.assistanceCard}>
          <Text style={styles.assistanceTitle}>Assistance Secured</Text>
          <LogoRider style={styles.assistanceLogo} />
          <Text style={styles.assistanceMechanicName}>Lorena Sanchez</Text>
          <Text style={styles.assistanceMechanicShop}>617 MotorParts & Accessories</Text>
          {/* <Text style={styles.assistanceMechanicPhone}>09123456789</Text> */}
        </View>
      </Animated.View>
    )}

  </SafeAreaView>

  );
};

export default CustomerLocation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "flex-start",
    alignItems: "center",
  },

  // Back Button
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "#fff",
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },

  // Pin Button
  pinLocation: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: "#2F398A",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  pinText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  // Bottom Info
  bottomInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#2F398A",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    elevation: 6,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
    color: "#FFFFFF",
  },
  infoSubtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#FFFFFF",
    marginBottom: 12,
  },

  mechanicRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 55,
    height: 55,
    marginRight: 10,
  },
  mechanicDetails: {
    flex: 1,
  },
  mechanicName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFB856",
  },
  mechanicShop: {
    fontSize: 14,
    color: "#FFFFFF",
    paddingBottom: 2,
  },
  mechanicPhone: {
    fontSize: 14,
    color: "#FFFFFF",
    marginTop: 2,
  },

  //For Modal
  assistanceOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.8)", 
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  assistanceCard: {
    backgroundColor: "#fff", 
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  assistanceTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2F398A",
    marginBottom: 10,
    textAlign: "center",
  },

  assistanceLogo: {
    width: 60,
    height: 60,
    marginBottom: 15,
  },

  assistanceMechanicName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2F398A",
    marginBottom: 4,
    textAlign: "center",
  },

  assistanceMechanicShop: {
    fontSize: 14,
    color: "#2F398A",
    marginBottom: 2,
    textAlign: "center",
  },

  assistanceMechanicPhone: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
  },

  // Cancel Button
  cancelButton: {
    marginTop: 10,
    backgroundColor: "#b63232ff",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },


  nextButton:{
    marginTop: 10,
    backgroundColor: "#56ff01ff",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },






});
