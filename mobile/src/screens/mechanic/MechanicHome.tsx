import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  Alert,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from 'react-native-maps';
import * as Location from "expo-location";
import { useMechanicSocket } from "./hooks/useMechanicSocket";
import LogoRider from "../../../assets/logo/logoRider.svg";
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const MechanicHome = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [rescueFee, setRescueFee] = useState('');

  const {
    isSocketReady,
    customerRequests,
    activeCustomer,
    customerLocation,
    isOnTheWay,
    acceptRequest,
    finishJob,
    sendLocation,
    updateStatusArrived,
  } = useMechanicSocket();

  useEffect(() => {
    if (activeCustomer) {
      setShowInfo(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      setShowInfo(false);
    }
  }, [activeCustomer]);

  useEffect(() => {
    const getUserLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      console.log("📍 Initial mechanic location:", location.coords);
    };

    getUserLocation();
  }, []);


  useEffect(() => {
    if (userLocation && activeCustomer && isOnTheWay) {
      setRouteCoords([
        { 
          latitude: userLocation.latitude, 
          longitude: userLocation.longitude 
        },
        { 
          latitude: activeCustomer.lat, 
          longitude: activeCustomer.lng 
        }
      ]);
    }
  }, [userLocation, activeCustomer, isOnTheWay]);

  useEffect(() => {
    if (activeCustomer && userLocation) {
      setRouteCoords([
        { latitude: userLocation.latitude, longitude: userLocation.longitude },
        { latitude: activeCustomer.lat, longitude: activeCustomer.lng }
      ]);
    } else {
      setRouteCoords([]);
    }
  }, [activeCustomer, userLocation]);

  useEffect(() => {
    let locationWatcher: Location.LocationSubscription | null = null;

    const startLocationTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      locationWatcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 1,
        },
        (locationUpdate) => {
          const coords = {
            latitude: locationUpdate.coords.latitude,
            longitude: locationUpdate.coords.longitude,
          };

          setUserLocation(coords);

          if (isOnTheWay && isSocketReady) {
            sendLocation(coords.latitude, coords.longitude);
          }

          if (!hasAnimated && mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: coords.latitude,
                longitude: coords.longitude,
                latitudeDelta: 0.002,
                longitudeDelta: 0.002,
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
  }, [isOnTheWay, isSocketReady, hasAnimated]);

  const handleAcceptRequest = (customer: any) => {
    if (!isSocketReady) {
      Alert.alert("Connection Error", "Socket not ready. Please try again.");
      return;
    }

    try {
      acceptRequest(customer);
    } catch (error) {
      console.error("❌ Error accepting job:", error);
      Alert.alert("Error", "Failed to accept job. Please try again.");
    }
  };

  const handleFinishJob = () => {
    if (!isSocketReady) {
      Alert.alert("Connection Error", "Socket not ready.");
      return;
    }
    setShowPaymentModal(true);
  };

  const handleSubmitPayment = () => {
    // Validate rescue fee based on payment status
    if (paymentStatus === 'paid') {
      if (!rescueFee || rescueFee.trim() === '' || parseFloat(rescueFee) <= 0) {
        Alert.alert("Error", "Please enter a valid rescue fee for paid status");
        return;
      }
    }

    // If unpaid, default to "0" if empty
    const finalRescueFee = paymentStatus === 'unpaid' && (!rescueFee || rescueFee.trim() === '') 
      ? '0' 
      : rescueFee;

    console.log("💰 Submitting payment:", {
      paymentMethod,
      paymentStatus,
      rescueFee: finalRescueFee,
    });

    setShowPaymentModal(false);
    
    finishJob({
      paymentMethod,
      paymentStatus,
      rescueFee: finalRescueFee,
    });
    
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 400,
      useNativeDriver: true,
    }).start();
    
    Alert.alert(
      "Service Completed", 
      `Job completed!\nMethod: ${paymentMethod}\nStatus: ${paymentStatus}\nRescue Fee: ₱${finalRescueFee}`
    );
    
    // Reset form AFTER showing alert
    setTimeout(() => {
      setPaymentMethod('cash');
      setPaymentStatus('unpaid');
      setRescueFee('');
    }, 500);
  };

  const initialRegion = {
    latitude: 14.5995,
    longitude: 120.9842,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <SafeAreaView style={styles.container}>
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
        initialRegion={initialRegion}
      >
        {customerLocation && (
          <Marker
            coordinate={customerLocation}
            title={activeCustomer?.problem || "Customer Location"}
            pinColor="red"
          />
        )}

        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="red"
            strokeWidth={3}
          />
        )}
      </MapView>

      {customerRequests.length > 0 && !showInfo && (
        <View style={styles.requestsContainer}>
          {customerRequests.map((req, idx) => (
<View key={req.customerId || idx} style={styles.requestCard}>
  <View style={styles.requestInfo}>
    <Text style={styles.requestTitle}>New Request #{idx + 1}</Text>
    
    {/* ✅ Bagong fields */}
    {req.vehicleType && (
      <Text style={styles.requestDetails}>
        🚗 {req.vehicleType} — {req.vehicleUnit || "N/A"}
      </Text>
    )}
    <Text style={styles.requestDetails}>
      🔧 {req.problemType || req.problem}
    </Text>
    {req.problem && req.problemType && req.problem !== req.problemType && (
      <Text style={styles.requestDetails}>💬 {req.problem}</Text>
    )}
    <Text style={styles.requestDistance}>
      📍 {req.distance?.toFixed(2) || "N/A"} km away
    </Text>
  </View>
  <TouchableOpacity
    style={[styles.acceptButton, !isSocketReady && styles.disabledButton]}
    onPress={() => handleAcceptRequest(req)}
    disabled={!isSocketReady}
  >
    <Text style={styles.acceptText}>Accept</Text>
  </TouchableOpacity>
</View>
          ))}
        </View>
      )}

      {showInfo && activeCustomer && (
        <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.mechanicRow}>
          <LogoRider style={styles.logo} />
          <View style={styles.mechanicDetails}>
            <Text style={styles.mechanicName}>
              {activeCustomer.vehicleType} — {activeCustomer.vehicleUnit}
            </Text>
            <Text style={styles.mechanicShop}>
              🔧 {activeCustomer.problemType || activeCustomer.problem}
            </Text>
            <Text style={styles.mechanicShop}>
              📍 {activeCustomer.lat.toFixed(4)}, {activeCustomer.lng.toFixed(4)}
            </Text>
          </View>
        </View>

          <TouchableOpacity style={styles.cancelButton} onPress={updateStatusArrived}>
            <Text style={styles.cancelText}>Mark as Arrived</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleFinishJob}>
            <Text style={styles.cancelText}>Finish Job</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {showPaymentModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Payment Details</Text>
            
            <Text style={styles.modalLabel}>Payment Method</Text>
            <View style={styles.rowBtns}>
              <TouchableOpacity
                style={[styles.selectBtn, paymentMethod === 'cash' && styles.selectedBtn]}
                onPress={() => setPaymentMethod('cash')}
              >
                <Text style={[styles.selectBtnText, paymentMethod === 'cash' && styles.selectedBtnText]}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectBtn, paymentMethod === 'gcash' && styles.selectedBtn]}
                onPress={() => setPaymentMethod('gcash')}
              >
                <Text style={[styles.selectBtnText, paymentMethod === 'gcash' && styles.selectedBtnText]}>GCash</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Payment Status</Text>
            <View style={styles.rowBtns}>
              <TouchableOpacity
                style={[styles.selectBtn, paymentStatus === 'paid' && styles.selectedBtn]}
                onPress={() => setPaymentStatus('paid')}
              >
                <Text style={[styles.selectBtnText, paymentStatus === 'paid' && styles.selectedBtnText]}>Paid</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectBtn, paymentStatus === 'unpaid' && styles.selectedBtn]}
                onPress={() => setPaymentStatus('unpaid')}
              >
                <Text style={[styles.selectBtnText, paymentStatus === 'unpaid' && styles.selectedBtnText]}>Unpaid</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Rescue Fee</Text>
            <View style={styles.inputRow}>
              <Text style={styles.pesoSign}>₱</Text>
              <TextInput
                style={styles.inputField}
                value={rescueFee}
                onChangeText={setRescueFee}
                placeholder="0.00"
                keyboardType="numeric"
                returnKeyType="done"
                maxLength={10}
              />
            </View>

            <View style={styles.rowBtns}>
              <TouchableOpacity style={[styles.selectBtn, { flex: 1, backgroundColor: '#2F398A' }]} onPress={handleSubmitPayment}>
                <Text style={[styles.selectBtnText, { color: '#fff' }]}>Submit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.selectBtn, { flex: 1, backgroundColor: '#ccc' }]} onPress={() => setShowPaymentModal(false)}>
                <Text style={[styles.selectBtnText, { color: '#333' }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default MechanicHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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

  requestsContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    maxHeight: 300,
  },

  requestCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 70,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 5,
  },

  requestInfo: {
    flex: 1,
  },

  requestTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2F398A",
    marginBottom: 4,
  },

  requestDetails: {
    fontSize: 12,
    color: "#555",
    marginBottom: 4,
  },

  requestDistance: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },

  acceptButton: {
    backgroundColor: "#2F398A",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 10,
  },

  disabledButton: {
    backgroundColor: "#ccc",
  },

  acceptText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },

  bottomInfo: {
    position: "absolute",
    bottom: '8%',
    left: 0,
    right: 0,
    backgroundColor: "#2F398A",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    elevation: 6,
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
    marginTop: 4,
  },

  cancelButton: {
    marginTop: 10,
    backgroundColor: "#FF6B6B",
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

  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },

  modalContent: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'stretch',
    elevation: 10,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#2F398A',
    textAlign: 'center',
  },

  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
    color: '#333',
  },

  rowBtns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  selectBtn: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  selectedBtn: {
    backgroundColor: '#2F398A',
    borderColor: '#2F398A',
  },

  selectedBtnText: {
    color: '#fff',
  },

  selectBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2F398A',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  pesoSign: {
    fontSize: 18,
    color: '#2F398A',
    marginRight: 4,
  },

  inputField: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'transparent',
    paddingVertical: 0,
  },

  inputBtn: {
    marginLeft: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  inputBtnText: {
    fontSize: 13,
    color: '#2F398A',
    fontWeight: '600',
  },
});