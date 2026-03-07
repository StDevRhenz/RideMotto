import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  BackHandler,
  Alert,
  TextInput,
  ScrollView,
  Modal,
  Image,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { PROVIDER_GOOGLE, Marker, Polyline, Circle } from "react-native-maps";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { useCustomerSocket } from "./hooks/useCustomerSocket";
import LogoRider from "../../../../assets/logo/logoRider.svg";
import { RootStackParams } from "../../../navigation/navigation.type";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCompanyLocation } from "./LocationHook";

// ─── Constants ───────────────────────────────────────────────────────────────

const SERVICE_RADIUS_METERS = 5000;

const PROBLEM_TYPES = [
  "Flat Tire",
  "Dead Battery",
  "Engine Overheating",
  "Car Stalled",
  "Brake Failure",
  "Fuel Empty",
  "Others",
];

const VEHICLE_TYPES = ["Motorcycle", "Car"];

// ─── Component ───────────────────────────────────────────────────────────────

const CustomerLocation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  // Animations
  const slideAnim = useRef(new Animated.Value(300)).current;
  const sheetAnim = useRef(new Animated.Value(600)).current;

  // Map
  const mapRef = useRef<MapView | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [isWithinServiceArea, setIsWithinServiceArea] = useState(true);
  const { location } = useCompanyLocation();

  // Socket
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

  // UI
  const [showInfo, setShowInfo] = useState(false);
  const [showRequestSheet, setShowRequestSheet] = useState(false);

  // Request Form State
  const [vehicleType, setVehicleType] = useState<string>("");
  const [vehicleUnit, setVehicleUnit] = useState<string>("");
  const [problemType, setProblemType] = useState<string>("");
  const [showProblemDropdown, setShowProblemDropdown] = useState(false);
  const [problemDescription, setProblemDescription] = useState<string>("");
  const [problemImage, setProblemImage] = useState<string | null>(null);

  // ─── Helpers ─────────────────────────────────────────────────────────────

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const openRequestSheet = () => {
    setShowRequestSheet(true);
    Animated.spring(sheetAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeRequestSheet = () => {
    Animated.timing(sheetAnim, {
      toValue: 600,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowRequestSheet(false);
      resetForm();
    });
  };

  const resetForm = () => {
    setVehicleType("");
    setVehicleUnit("");
    setProblemType("");
    setProblemDescription("");
    setProblemImage(null);
    setShowProblemDropdown(false);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera roll permission is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setProblemImage(result.assets[0].uri);
    }
  };

  // ─── Effects ─────────────────────────────────────────────────────────────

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

  useEffect(() => {
    if (assignedMechanic) {
      setShowInfo(true);
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start();
    } else {
      setShowInfo(false);
    }
  }, [assignedMechanic]);

  useEffect(() => {
    if (!completionData) return;
    Alert.alert("Service Complete", "The mechanic has completed the service. Thank you!", [
      {
        text: "OK",
        onPress: () => {
          navigation.navigate("CustomerServiceStatus", {
            tracking_id: completionData.trackingId,
            payment_method: completionData.paymentMethod,
            payment_status: completionData.paymentStatus,
            mechanic_name: completionData.mechanicName,
            rescue_fee: completionData.rescueFee,
          });
        },
      },
    ]);
  }, [completionData]);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
        navigation.reset({ index: 0, routes: [{ name: "CustomerTabs", params: { screen: "Home" } }] });
        backHandler.remove();
        return true;
      });
      return () => backHandler.remove();
    }, [navigation])
  );

  useEffect(() => {
    let locationWatcher: Location.LocationSubscription | null = null;
    const startLocationTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        return;
      }
      locationWatcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 1 },
        (locationUpdate) => {
          const coords = { lat: locationUpdate.coords.latitude, lng: locationUpdate.coords.longitude };
          setUserLocation({ latitude: coords.lat, longitude: coords.lng });
          if ((isWaitingForMechanic || assignedMechanic) && isSocketReady) sendLocation(coords.lat, coords.lng);
          if (location && !mechanicLocation) {
            setRouteCoords([
              { latitude: coords.lat, longitude: coords.lng },
              { latitude: location.location_latitude, longitude: location.location_longitude },
            ]);
          }
          if (mechanicLocation) {
            setRouteCoords([{ latitude: coords.lat, longitude: coords.lng }, mechanicLocation]);
          }
          if (!hasAnimated && mapRef.current) {
            mapRef.current.animateToRegion({ latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.002, longitudeDelta: 0.002 }, 1000);
            setHasAnimated(true);
          }
        }
      );
    };
    startLocationTracking();
    return () => { if (locationWatcher) locationWatcher.remove(); };
  }, [isWaitingForMechanic, assignedMechanic, location, mechanicLocation, isSocketReady, hasAnimated]);

  // ─── Handlers ────────────────────────────────────────────────────────────

  const handlePinLocation = () => {
    if (!userLocation) { Alert.alert("Error", "User location not available yet!"); return; }
    if (!isWithinServiceArea) {
      Alert.alert("Out of Service Area", `Sorry, you are outside our ${SERVICE_RADIUS_METERS}m service radius.`, [{ text: "OK" }]);
      return;
    }
    if (!isSocketReady) { Alert.alert("Connection Error", "Not connected to server. Please try again."); return; }
    openRequestSheet();
  };

  const handleConfirmRequest = () => {
    if (!vehicleType) { Alert.alert("Required", "Please select a vehicle type."); return; }
    if (!vehicleUnit.trim()) { Alert.alert("Required", "Please enter your vehicle unit/model."); return; }
    if (!problemType) { Alert.alert("Required", "Please select a problem type."); return; }

    closeRequestSheet();

    try {
      requestAssistance(
        userLocation!.latitude,
        userLocation!.longitude,
        problemDescription || problemType,
        {
          vehicleType,
          vehicleUnit,
          problemType,
          problemImage,
        }
      );
    } catch (error) {
      console.error("❌ Error sending request:", error);
      Alert.alert("Error", "Failed to send request. Please try again.");
    }
  };

  const handleCancel = () => {
    if (!isSocketReady) { Alert.alert("Connection Error", "Not connected to server."); return; }
    try {
      cancelRequest();
      setShowInfo(false);
      Animated.timing(slideAnim, { toValue: 300, duration: 400, useNativeDriver: true }).start();
    } catch (error) {
      Alert.alert("Error", "Failed to cancel request.");
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      {/* Connection Banner */}
      {!isSocketReady && (
        <View style={styles.connectionBanner}>
          <Text style={styles.connectionText}>⚠️ Connecting to server...</Text>
        </View>
      )}

      {/* Map */}
      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={{ flex: 1 }}
        showsUserLocation={true}
        initialRegion={{ latitude: 14.5995, longitude: 120.9842, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
      >
        {location && (
          <Marker coordinate={{ latitude: location.location_latitude, longitude: location.location_longitude }} title={location.company_name} description={location.location_name} />
        )}
        {location && (
          <Circle center={{ latitude: location.location_latitude, longitude: location.location_longitude }} radius={SERVICE_RADIUS_METERS} strokeColor="#FF0000" strokeWidth={3} fillColor="rgba(255,0,0,0.1)" />
        )}
        {mechanicLocation && (
          <Marker coordinate={mechanicLocation} title={assignedMechanic?.mechanicName || "Mechanic"} pinColor="blue" />
        )}
        {routeCoords.length > 0 && <Polyline coordinates={routeCoords} strokeColor="red" strokeWidth={2} />}
      </MapView>

      {/* Pin Button */}
      {!showInfo && !isWaitingForMechanic && (
        <TouchableOpacity
          style={[styles.pinLocation, !isSocketReady && styles.disabledButton]}
          onPress={handlePinLocation}
          disabled={!isSocketReady}
        >
          <Text style={styles.pinText}>
            {!isSocketReady ? "Connecting..." : !isWithinServiceArea ? `Outside Service Area (${SERVICE_RADIUS_METERS}m)` : "Pin this Location"}
          </Text>
        </TouchableOpacity>
      )}

      {/* Waiting Overlay */}
      {isWaitingForMechanic && !showInfo && (
        <View style={styles.waitingOverlay}>
          <View style={styles.waitingCard}>
            <Text style={styles.waitingTitle}>Finding a Mechanic...</Text>
            <Text style={styles.waitingText}>Please wait while mechanics nearby are checking your request.</Text>
            <TouchableOpacity style={styles.cancelWaitingButton} onPress={handleCancel}>
              <Text style={styles.cancelWaitingText}>Cancel Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Mechanic Info Panel */}
      {showInfo && assignedMechanic && (
        <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.infoTitle}>Help is on the road — sit tight!</Text>
          <Text style={styles.infoSubtitle}>Almost there! Your mechanic is just around the corner.</Text>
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

      {/* ── Request Bottom Sheet ── */}
      {showRequestSheet && (
        <Modal transparent animationType="none" visible={showRequestSheet} onRequestClose={closeRequestSheet}>
          <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={closeRequestSheet} />
          <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}>
            {/* Handle */}
            <View style={styles.sheetHandle} />

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sheetTitle}>Request Assistance</Text>
              <Text style={styles.sheetSubtitle}>Fill in your details so we can help you faster.</Text>

              {/* Vehicle Type */}
              <Text style={styles.fieldLabel}>Vehicle Type <Text style={styles.required}>*</Text></Text>
              <View style={styles.vehicleRow}>
                {VEHICLE_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.vehicleBtn, vehicleType === type && styles.vehicleBtnActive]}
                    onPress={() => setVehicleType(type)}
                  >
                    <Text style={[styles.vehicleBtnText, vehicleType === type && styles.vehicleBtnTextActive]}>
                      {type === "Motorcycle" ? "🏍️" : "🚗"} {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Vehicle Unit */}
              <Text style={styles.fieldLabel}>Vehicle Model / Unit <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.textInput}
                value={vehicleUnit}
                onChangeText={setVehicleUnit}
                placeholder="e.g. Honda Click 125i, Toyota Vios"
                placeholderTextColor="#aaa"
              />

              {/* Problem Type Dropdown */}
              <Text style={styles.fieldLabel}>Problem Type <Text style={styles.required}>*</Text></Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowProblemDropdown(!showProblemDropdown)}
              >
                <Text style={[styles.dropdownText, !problemType && { color: "#aaa" }]}>
                  {problemType || "Select a problem..."}
                </Text>
                <Text style={styles.dropdownArrow}>{showProblemDropdown ? "▲" : "▼"}</Text>
              </TouchableOpacity>
              {showProblemDropdown && (
                <View style={styles.dropdownList}>
                  {PROBLEM_TYPES.map((p) => (
                    <TouchableOpacity
                      key={p}
                      style={[styles.dropdownItem, problemType === p && styles.dropdownItemActive]}
                      onPress={() => { setProblemType(p); setShowProblemDropdown(false); }}
                    >
                      <Text style={[styles.dropdownItemText, problemType === p && styles.dropdownItemTextActive]}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Problem Description */}
              <Text style={styles.fieldLabel}>Additional Details <Text style={styles.optional}>(optional)</Text></Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={problemDescription}
                onChangeText={setProblemDescription}
                placeholder="Describe your problem in more detail..."
                placeholderTextColor="#aaa"
                multiline
                numberOfLines={3}
              />

              {/* Problem Image */}
              <Text style={styles.fieldLabel}>Problem Photo <Text style={styles.optional}>(optional)</Text></Text>
              <TouchableOpacity style={styles.imageUploadBtn} onPress={pickImage}>
                {problemImage ? (
                  <Image source={{ uri: problemImage }} style={styles.previewImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderIcon}>📷</Text>
                    <Text style={styles.imagePlaceholderText}>Tap to upload photo</Text>
                  </View>
                )}
              </TouchableOpacity>
              {problemImage && (
                <TouchableOpacity onPress={() => setProblemImage(null)}>
                  <Text style={styles.removeImage}>✕ Remove photo</Text>
                </TouchableOpacity>
              )}

              {/* Confirm Button */}
              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmRequest}>
                <Text style={styles.confirmBtnText}>Confirm Request</Text>
              </TouchableOpacity>

              <View style={{ height: 30 }} />
            </ScrollView>
          </Animated.View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

export default CustomerLocation;

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  connectionBanner: {
    position: "absolute", top: 0, left: 0, right: 0,
    backgroundColor: "#FFA500", padding: 10, zIndex: 1000, alignItems: "center",
  },
  connectionText: { color: "#fff", fontSize: 14, fontWeight: "600" },

  pinLocation: {
    position: "absolute", bottom: 40, left: 20, right: 20,
    backgroundColor: "#2F398A", paddingVertical: 14, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 4,
  },
  disabledButton: { backgroundColor: "#ccc" },
  pinText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  bottomInfo: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#2F398A", borderTopLeftRadius: 25, borderTopRightRadius: 25,
    padding: 20, elevation: 6,
  },
  infoTitle: { fontSize: 16, fontWeight: "600", textAlign: "center", marginBottom: 10, color: "#FFFFFF" },
  infoSubtitle: { fontSize: 14, textAlign: "center", color: "#FFFFFF", marginBottom: 12 },
  mechanicRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  logo: { width: 55, height: 55, marginRight: 10 },
  mechanicDetails: { flex: 1 },
  mechanicName: { fontSize: 16, fontWeight: "bold", color: "#FFB856" },
  mechanicShop: { fontSize: 14, color: "#FFFFFF", paddingBottom: 2 },
  mechanicPhone: { fontSize: 14, color: "#FFFFFF", marginTop: 2 },
  cancelButton: {
    marginTop: 10, backgroundColor: "#b63232ff", borderRadius: 10,
    paddingVertical: 12, alignItems: "center", justifyContent: "center",
  },
  cancelText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  horizontalLine: { width: "100%", height: 1, backgroundColor: "#DFE2FF", marginBottom: 10 },

  waitingOverlay: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", paddingHorizontal: 20,
  },
  waitingCard: {
    backgroundColor: "white", padding: 20, borderRadius: 10, width: "80%",
    shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 10, elevation: 10,
  },
  waitingTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  waitingText: { textAlign: "center", marginBottom: 15 },
  cancelWaitingButton: { backgroundColor: "#ff4444", padding: 12, borderRadius: 8, marginTop: 10 },
  cancelWaitingText: { color: "#fff", textAlign: "center", fontWeight: "600" },

  // ── Bottom Sheet ──
  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 0,
    maxHeight: "90%",
    shadowColor: "#000", shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 20,
  },
  sheetHandle: {
    width: 40, height: 4, backgroundColor: "#ddd",
    borderRadius: 2, alignSelf: "center", marginBottom: 16,
  },
  sheetTitle: { fontSize: 20, fontWeight: "700", color: "#2F398A", marginBottom: 4 },
  sheetSubtitle: { fontSize: 13, color: "#888", marginBottom: 20 },

  fieldLabel: { fontSize: 14, fontWeight: "600", color: "#333", marginBottom: 8, marginTop: 12 },
  required: { color: "#e74c3c" },
  optional: { color: "#aaa", fontWeight: "400" },

  vehicleRow: { flexDirection: "row", gap: 10 },
  vehicleBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5,
    borderColor: "#ddd", alignItems: "center", backgroundColor: "#fafafa",
  },
  vehicleBtnActive: { borderColor: "#2F398A", backgroundColor: "#eef0fb" },
  vehicleBtnText: { fontSize: 14, color: "#888", fontWeight: "500" },
  vehicleBtnTextActive: { color: "#2F398A", fontWeight: "700" },

  textInput: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11, fontSize: 14,
    color: "#333", backgroundColor: "#fafafa",
  },
  textArea: { height: 80, textAlignVertical: "top" },

  dropdown: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "#fafafa",
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  dropdownText: { fontSize: 14, color: "#333" },
  dropdownArrow: { fontSize: 12, color: "#888" },
  dropdownList: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    marginTop: 4, backgroundColor: "#fff", overflow: "hidden",
  },
  dropdownItem: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  dropdownItemActive: { backgroundColor: "#eef0fb" },
  dropdownItemText: { fontSize: 14, color: "#333" },
  dropdownItemTextActive: { color: "#2F398A", fontWeight: "600" },

  imageUploadBtn: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    overflow: "hidden", backgroundColor: "#fafafa",
  },
  imagePlaceholder: { height: 100, alignItems: "center", justifyContent: "center" },
  imagePlaceholderIcon: { fontSize: 28, marginBottom: 6 },
  imagePlaceholderText: { fontSize: 13, color: "#aaa" },
  previewImage: { width: "100%", height: 160, resizeMode: "cover" },
  removeImage: { fontSize: 13, color: "#e74c3c", marginTop: 6, textAlign: "right" },

  confirmBtn: {
    marginTop: 20, backgroundColor: "#2F398A", borderRadius: 12,
    paddingVertical: 14, alignItems: "center",
  },
  confirmBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});