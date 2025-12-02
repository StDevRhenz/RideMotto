import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  BackHandler,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { PROVIDER_GOOGLE, Marker, Polyline, Circle } from 'react-native-maps';
import * as Location from "expo-location";
import { useCustomerSocket } from "./hooks/useCustomerSocket";
import LogoRider from "../../../../assets/logo/logoRider.svg";

import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCompanyLocation } from "./LocationHook";

const CustomerLocation = () => {
  const SERVICE_RADIUS_METERS = 5000;

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const { location } = useCompanyLocation();
  
  // Use custom socket hook
  const {
    isSocketReady,
    isWaitingForMechanic,
    assignedMechanic,
    mechanicLocation,
    completionData,
    requestAssistance,
    cancelRequest,
    sendLocation,
  } = useCustomerSocket();

  const [showInfo, setShowInfo] = useState(false);
  const [isWithinServiceArea, setIsWithinServiceArea] = useState(true);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    if (userLocation && location) {
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        location.location_latitude,
        location.location_longitude
      );
      setIsWithinServiceArea(distance <= SERVICE_RADIUS_METERS / 1000);
    }
  }, [userLocation, location]);

  // Show info panel when mechanic is assigned
  useEffect(() => {
    if (assignedMechanic) {
      setShowInfo(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      setShowInfo(false);
    }
  }, [assignedMechanic]);

  // Handle job completion
  useEffect(() => {
    if (!assignedMechanic && !isWaitingForMechanic && showInfo) {
      // Job was completed
      Alert.alert(
        "Service Complete",
        "The mechanic has completed the service. Thank you!",
        [
          {
            text: "OK",
            onPress: () => {
              console.log("nikgga:", completionData.paymentMethod)
              navigation.navigate("CustomerServiceStatus", { 
                tracking_id: completionData.trackingId,
                payment_method: completionData.paymentMethod,
                payment_status: completionData.paymentStatus,
                mechanic_name: completionData.mechanicName,
                rescue_fee: completionData.rescueFee,
              });
            },
          },
        ]
      );
    }
  }, [assignedMechanic, isWaitingForMechanic, showInfo, completionData]);

  // Back Button handler
  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        backHandler.remove();
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );

  // Location tracking
  useEffect(() => {
    let locationWatcher: Location.LocationSubscription | null = null;

    const startLocationTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        return;
      }

      locationWatcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 1
        },
        (locationUpdate) => {
          const coords = {
            lat: locationUpdate.coords.latitude,
            lng: locationUpdate.coords.longitude
          };

          setUserLocation({
            latitude: coords.lat,
            longitude: coords.lng,
          });

          // Send location if waiting for mechanic or mechanic is assigned
          if ((isWaitingForMechanic || assignedMechanic) && isSocketReady) {
            sendLocation(coords.lat, coords.lng);
          }

          // Update route coordinates
          if (location && !mechanicLocation) {
            setRouteCoords([
              { latitude: coords.lat, longitude: coords.lng },
              {
                latitude: location.location_latitude,
                longitude: location.location_longitude
              }
            ]);
          }

          if (mechanicLocation) {
            setRouteCoords([
              { latitude: coords.lat, longitude: coords.lng },
              mechanicLocation
            ]);
          }

          // Animate camera once
          if (!hasAnimated && mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: coords.lat,
                longitude: coords.lng,
                latitudeDelta: 0.002,
                longitudeDelta: 0.002
              },
              1000
            );
            setHasAnimated(true);
          }
        }
      );
    };

    startLocationTracking();

    return () => {
      if (locationWatcher) locationWatcher.remove();
    };
  }, [isWaitingForMechanic, assignedMechanic, location, mechanicLocation, isSocketReady, hasAnimated]);

  // Pin location (request assistance)
  const handlePinLocation = () => {
    if (!userLocation) {
      Alert.alert("Error", "User location not available yet!");
      return;
    }

    if (!isWithinServiceArea) {
      Alert.alert(
        "Out of Service Area",
        `Sorry, you are outside our ${SERVICE_RADIUS_METERS}m service radius. Please move closer to request assistance.`,
        [{ text: "OK" }]
      );
      return;
    }

    if (!isSocketReady) {
      Alert.alert("Connection Error", "Not connected to server. Please try again.");
      return;
    }

    // Confirmation alert before sending request
    Alert.alert(
      "Request Mechanic Assistance",
      "Are you sure you want to request a mechanic to your current location?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Confirm",
          onPress: () => {
            try {
              requestAssistance(userLocation.latitude, userLocation.longitude);
            } catch (error) {
              console.error("❌ Error sending request:", error);
              Alert.alert("Error", "Failed to send request. Please try again.");
            }
          }
        }
      ]
    );
  };

  // Cancel request
  const handleCancel = () => {
    if (!isSocketReady) {
      Alert.alert("Connection Error", "Not connected to server.");
      return;
    }

    try {
      cancelRequest();
      setShowInfo(false);
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error("❌ Error cancelling request:", error);
      Alert.alert("Error", "Failed to cancel request.");
    }
  };


  const mapInitialRegion = {
    latitude: 14.5995,
    longitude: 120.9842,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Connection Status Indicator */}
      {!isSocketReady && (
        <View style={styles.connectionBanner}>
          <Text style={styles.connectionText}>⚠️ Connecting to server...</Text>
        </View>
      )}

      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={{ flex: 1 }}
        showsUserLocation={true}
        initialRegion={mapInitialRegion}
      >
        {/* Company Marker */}
        {location && (
          <Marker
            coordinate={{
              latitude: location.location_latitude,
              longitude: location.location_longitude,
            }}
            title={location.company_name}
            description={location.location_name}
          />
        )}

        {/* 5km Service Area Circle */}
        {location && (
          <Circle
            center={{
              latitude: location.location_latitude,
              longitude: location.location_longitude,
            }}
            radius={SERVICE_RADIUS_METERS}
            strokeColor="#FF0000" // Red border for visibility
            strokeWidth={3}
            fillColor="rgba(255, 0, 0, 0.15)" // Light red fill
          />
        )}

        {/* Mechanic Marker */}
        {mechanicLocation && (
          <Marker
            coordinate={mechanicLocation}
            title={assignedMechanic?.mechanicName || "Mechanic"}
            pinColor="blue"
          />
        )}

        {/* Route */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="red"
            strokeWidth={2}
          />
        )}
      </MapView>

      {/* Pin Button */}
      {!showInfo && !isWaitingForMechanic && (
        <TouchableOpacity 
          style={[
            styles.pinLocation, 
            !isSocketReady && styles.disabledButton
          ]} 
          onPress={handlePinLocation}
          disabled={!isSocketReady}
        >
          <Text style={styles.pinText}>
            {!isSocketReady 
              ? "Connecting..." 
              : !isWithinServiceArea 
              ? `Outside Service Area (${SERVICE_RADIUS_METERS}m)` 
              : "Pin this Location"}
          </Text>
        </TouchableOpacity>
      )}

      {/* Waiting Overlay */}
      {isWaitingForMechanic && !showInfo && (
        <View style={styles.waitingOverlay}>
          <View style={styles.waitingCard}>
            <Text style={styles.waitingTitle}>Finding a Mechanic...</Text>
            <Text style={styles.waitingText}>
              Please wait while mechanics nearby are checking your request.
            </Text>
            <TouchableOpacity 
              style={styles.cancelWaitingButton}
              onPress={handleCancel}
            >
              <Text style={styles.cancelWaitingText}>Cancel Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Mechanic Info */}
      {showInfo && assignedMechanic && (
        <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.infoTitle}>Help is on the road — sit tight!</Text>
          <Text style={styles.infoSubtitle}>
            Almost there! Your mechanic is just around the corner.
          </Text>

          <View style={styles.horizontalLine} />

          <View style={styles.mechanicRow}>
            <View style={styles.mechanicDetails}>
              <Text style={styles.mechanicName}>{assignedMechanic.mechanicName}</Text>
              <Text style={styles.mechanicShop}>{assignedMechanic.shopName}</Text>
              <Text style={styles.mechanicPhone}>{assignedMechanic.phone}</Text>
            </View>
            <LogoRider style={styles.logo} />
          </View>

          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelText}>Cancel Emergency</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* gUSTO KO AFTER THE Transaction When it completed dapat Redirect sa CustomerService Status
      <TouchableOpacity
      onPress={completedTracking}
      >
        <Text>Hello</Text>

      </TouchableOpacity> */}

    </SafeAreaView>
  );
};

export default CustomerLocation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  connectionBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFA500",
    padding: 10,
    zIndex: 1000,
    alignItems: "center",
  },

  connectionText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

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

  disabledButton: {
    backgroundColor: "#ccc",
  },

  pinText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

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

  horizontalLine: {
    width: "100%",
    height: 1,
    backgroundColor: "#DFE2FF",
    marginBottom: 10,
  },

  waitingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  waitingCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  waitingText: {
    textAlign: "center",
    marginBottom: 15,
  },
  cancelWaitingButton: {
    backgroundColor: "#ff4444",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  cancelWaitingText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});
