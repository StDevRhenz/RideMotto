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
import BackButton from "../../../../assets/icons/backButton.svg";
import { getDirections } from "../../../services/directionService";

const SERVICE_RADIUS_METERS = 100000;
const ROUTE_REFETCH_METERS = 20;

const PROBLEM_TYPES = [
  "Flat Tire", "Dead Battery", "Engine Overheating",
  "Car Stalled", "Brake Failure", "Fuel Empty", "Others",
];

const VEHICLE_TYPES = ["Motorcycle", "Car"];

const VEHICLE_SUGGESTIONS: Record<string, string[]> = {
  Motorcycle: [
    "Yamaha Aerox 155",
    "Honda ADV160",
    "Suzuki Raider R150 Fi",
    "Honda Click 125i",
    "Suzuki Burgman Street",
    "Honda Click 160",
    "Yamaha Sniper 155",
    "Honda Giorno",
    "Yamaha Mio Fazzio",
    "Yamaha Xmax",
  ],
  Car: [
    "Mitsubishi Xpander",
    "Toyota Vios",
    "Toyota Avanza",
    "Toyota Hilux",
    "Toyota Innova",
    "Toyota Fortuner",
  ],
};

const PulseRing = ({ delay = 0 }: { delay?: number }) => {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 1400, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1400, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.6, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <Animated.View style={[styles.pulseRing, { transform: [{ scale }], opacity }]} />
  );
};

const CustomerLocation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  const slideAnim = useRef(new Animated.Value(300)).current;
  const sheetAnim = useRef(new Animated.Value(600)).current;

  const mapRef = useRef<MapView | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const lastFetchCoordsRef = useRef<{ latitude: number; longitude: number } | null>(null);
  const [isWithinServiceArea, setIsWithinServiceArea] = useState(true);
  const { location } = useCompanyLocation();

  const {
    isSocketReady,
    isWaitingForMechanic,
    assignedMechanic,
    mechanicLocation,
    completionData,
    setCompletionData,
    isArrived,
    requestAssistance,
    cancelRequest,
    sendLocation,
  } = useCustomerSocket();

  const mechanicLocationRef = useRef(mechanicLocation);
  const locationRef = useRef(location);

  const [showInfo, setShowInfo] = useState(false);
  const [showRequestSheet, setShowRequestSheet] = useState(false);
  const [vehicleType, setVehicleType] = useState<string>("");
  const [vehicleUnit, setVehicleUnit] = useState<string>("");
  const [problemType, setProblemType] = useState<string>("");
  const [showProblemDropdown, setShowProblemDropdown] = useState(false);
  const [problemDescription, setProblemDescription] = useState<string>("");
  const [problemImage, setProblemImage] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const handleBack = () => {
    closeRequestSheet();
  };

  const openRequestSheet = () => {
    setShowRequestSheet(true);
    Animated.spring(sheetAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
  };

  const closeRequestSheet = () => {
    Animated.timing(sheetAnim, { toValue: 600, duration: 300, useNativeDriver: true }).start(() => {
      setShowRequestSheet(false);
      resetForm();
    });
  };

  const resetForm = () => {
    setVehicleType(""); setVehicleUnit(""); setProblemType("");
    setProblemDescription(""); setProblemImage(null); setShowProblemDropdown(false);
    setShowSuggestions(false); setFilteredSuggestions([]);
  };

  const handleVehicleUnitChange = (text: string) => {
    setVehicleUnit(text);
    if (vehicleType) {
      const pool = VEHICLE_SUGGESTIONS[vehicleType] || [];
      const filtered = text.trim().length > 0
        ? pool.filter((s) => s.toLowerCase().includes(text.toLowerCase()))
        : pool;
      setFilteredSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    }
  };

  const handleVehicleUnitFocus = () => {
    if (vehicleType) {
      const pool = VEHICLE_SUGGESTIONS[vehicleType] || [];
      const filtered = vehicleUnit.trim().length > 0
        ? pool.filter((s) => s.toLowerCase().includes(vehicleUnit.toLowerCase()))
        : pool;
      setFilteredSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setVehicleUnit(suggestion);
    setShowSuggestions(false);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") { Alert.alert("Permission Denied", "Camera roll permission is required."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) setProblemImage(result.assets[0].uri);
  };

  // ✅ Zoom to user location button handler
  const handleZoomToUser = () => {
    if (!userLocation || !mapRef.current) return;
    mapRef.current.animateToRegion({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.002,
      longitudeDelta: 0.002,
    }, 800);
  };

  useEffect(() => {
    mechanicLocationRef.current = mechanicLocation;
  }, [mechanicLocation]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    if (userLocation && location) {
      const distance = calculateDistance(
        userLocation.latitude, userLocation.longitude,
        location.location_latitude, location.location_longitude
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
          setCompletionData(null);
          navigation.navigate("CustomerServiceStatus", {
            tracking_id: completionData.trackingId,
            payment_method: completionData.paymentMethod,
            payment_status: completionData.paymentStatus,
            mechanic_name: completionData.mechanicName,
            rescue_fee: completionData.rescueFee,
            service_fee: completionData.serviceFee,
          });
        },
      },
    ]);
  }, [completionData, navigation, setCompletionData]);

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
      if (status !== "granted") { Alert.alert("Permission Denied", "Location permission is required"); return; }
      locationWatcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 1 },
        async (locationUpdate) => {
          const coords = { lat: locationUpdate.coords.latitude, lng: locationUpdate.coords.longitude };
          setUserLocation({ latitude: coords.lat, longitude: coords.lng });
          if ((isWaitingForMechanic || assignedMechanic) && isSocketReady) sendLocation(coords.lat, coords.lng);

          // OSRM routing
          const currentCoords = { latitude: coords.lat, longitude: coords.lng };
          const shouldRefetch = !lastFetchCoordsRef.current || (() => {
            const R = 6371000;
            const dLat = ((currentCoords.latitude - lastFetchCoordsRef.current!.latitude) * Math.PI) / 180;
            const dLng = ((currentCoords.longitude - lastFetchCoordsRef.current!.longitude) * Math.PI) / 180;
            const a =
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos((lastFetchCoordsRef.current!.latitude * Math.PI) / 180) *
              Math.cos((currentCoords.latitude * Math.PI) / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
            const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return distance > ROUTE_REFETCH_METERS;
          })();

          if (shouldRefetch) {
            lastFetchCoordsRef.current = currentCoords;

            if (locationRef.current && !mechanicLocationRef.current) {
              const route = await getDirections(
                { latitude: coords.lat, longitude: coords.lng },
                { latitude: locationRef.current.location_latitude, longitude: locationRef.current.location_longitude }
              );
              setRouteCoords(route.length > 0 ? route : [
                { latitude: coords.lat, longitude: coords.lng },
                { latitude: locationRef.current.location_latitude, longitude: locationRef.current.location_longitude },
              ]);
            }
            if (mechanicLocationRef.current) {
              const route = await getDirections(
                { latitude: coords.lat, longitude: coords.lng },
                mechanicLocationRef.current
              );
              setRouteCoords(route.length > 0 ? route : [
                { latitude: coords.lat, longitude: coords.lng },
                mechanicLocationRef.current,
              ]);
            }
          }

          // ✅ Auto-zoom ONLY kapag may mechanic na
          if (mechanicLocationRef.current && mapRef.current && !showRequestSheet) {
            mapRef.current.animateToRegion({
              latitude: coords.lat,
              longitude: coords.lng,
              latitudeDelta: 0.002,
              longitudeDelta: 0.002,
            }, 1000);
          }
        }
      );
    };
    startLocationTracking();
    return () => { if (locationWatcher) locationWatcher.remove(); };
  }, [isWaitingForMechanic, assignedMechanic, isSocketReady]);

  const handlePinLocation = () => {
    if (!userLocation) { Alert.alert("Error", "User location not available yet!"); return; }
    if (!isWithinServiceArea) {
      Alert.alert("Out of Service Area", `Sorry, you are outside our service radius.`, [{ text: "OK" }]);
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
      requestAssistance(userLocation!.latitude, userLocation!.longitude, problemDescription || problemType, {
        vehicleType, vehicleUnit, problemType, problemImage,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to send request. Please try again.");
    }
  };

const handleCancel = () => {
  if (!isSocketReady) {
    Alert.alert("Connection Error", "Not connected to server.");
    return;
  }

  // First Alert
  Alert.alert(
    "Cancel Request",
    "Are you sure you want to cancel your request?",
    [
      { text: "No", style: "cancel" },
      {
        text: "Yes",
        style: "destructive",
        onPress: () => {
          // Second Alert for double-check
          Alert.alert(
            "Confirm Cancellation",
            "This action cannot be undone. Do you really want to cancel?",
            [
              { text: "No", style: "cancel" },
              {
                text: "Yes, Cancel",
                style: "destructive",
                onPress: () => {
                  try {
                    cancelRequest();
                    setShowInfo(false);
                    Animated.timing(slideAnim, {
                      toValue: 300,
                      duration: 400,
                      useNativeDriver: true
                    }).start();
                  } catch (error) {
                    Alert.alert("Error", "Failed to cancel request.");
                  }
                },
              },
            ]
          );
        },
      },
    ]
  );
};

  return (
    <SafeAreaView style={styles.container}>
      {!isSocketReady && (
        <View style={styles.connectionBanner}>
          <Text style={styles.connectionText}>Connecting to server...</Text>
        </View>
      )}

      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={{ flex: 1 }}
        showsUserLocation={true}
        initialRegion={{ latitude: 14.5995, longitude: 120.9842, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
      >
        {location && (
          <Marker
            coordinate={{ latitude: location.location_latitude, longitude: location.location_longitude }}
            title={location.company_name}
            description={location.location_name}
          />
        )}
        {location && (
          <Circle
            center={{ latitude: location.location_latitude, longitude: location.location_longitude }}
            radius={SERVICE_RADIUS_METERS}
            strokeColor="#FF0000" strokeWidth={3} fillColor="rgba(255,0,0,0.1)"
          />
        )}
        {mechanicLocation && (
          <Marker coordinate={mechanicLocation} title={assignedMechanic?.mechanicName || "Mechanic"} pinColor="blue" />
        )}
        {routeCoords.length > 0 && <Polyline coordinates={routeCoords} strokeColor="red" strokeWidth={2} />}
      </MapView>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <BackButton width={40} height={30} />
      </TouchableOpacity>

      {/* ✅ Zoom to My Location Button */}
      <TouchableOpacity style={styles.zoomButton} onPress={handleZoomToUser}>
        <Text style={styles.zoomButtonText}>📍</Text>
      </TouchableOpacity>

      {/* Pin Button */}
      {!showInfo && !isWaitingForMechanic && (
        <TouchableOpacity
          style={[styles.pinLocation, !isSocketReady && styles.disabledButton]}
          onPress={handlePinLocation}
          disabled={!isSocketReady}
        >
          <Text style={styles.pinText}>
            {!isSocketReady ? "Connecting..." : !isWithinServiceArea ? "Outside Service Area" : "Pin this Location"}
          </Text>
        </TouchableOpacity>
      )}

      {/* Waiting Overlay */}
      {isWaitingForMechanic && !showInfo && (
        <View style={styles.waitingOverlay}>
          <View style={styles.pulseContainer}>
            <PulseRing delay={0} />
            <PulseRing delay={500} />
            <PulseRing delay={1000} />
            <View style={styles.pulseCenter}>
              <LogoRider width={48} height={48} />
            </View>
          </View>
          <Text style={styles.waitingTitle}>Finding a Mechanic</Text>
          <Text style={styles.waitingText}>Please wait while mechanics nearby are checking your request.</Text>
          <TouchableOpacity style={styles.cancelWaitingButton} onPress={handleCancel}>
            <Text style={styles.cancelWaitingText}>Cancel Request</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Mechanic Info Panel */}
      {showInfo && assignedMechanic && (
        <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>

          {/* Status header */}
          <View style={styles.statusHeader}>
            <View style={[styles.statusDot, { backgroundColor: isArrived ? '#4ade80' : '#fbbf24' }]} />
            <Text style={styles.infoTitle}>
              {isArrived ? "Mechanic has arrived" : "Help is on the way"}
            </Text>
          </View>
          <Text style={styles.infoSubtitle}>
            {isArrived
              ? "Your mechanic is here and ready to assist you."
              : "Your mechanic is heading to your location."
            }
          </Text>

          <View style={styles.horizontalLine} />

          {/* Mechanic row with avatar */}
          <View style={styles.mechanicRow}>
            <View style={styles.avatarCircle}>
              <LogoRider width={36} height={36} />
            </View>
            <View style={styles.mechanicDetails}>
              <Text style={styles.mechanicName}>{assignedMechanic.mechanicName}</Text>
              <Text style={styles.mechanicShop}>{assignedMechanic.shopName}</Text>
              <Text style={styles.mechanicPhone}>{assignedMechanic.phone}</Text>
            </View>
          </View>

          {isArrived && (
            <View style={styles.arrivedBanner}>
              <View style={styles.arrivedBannerDot} />
              <Text style={styles.arrivedBannerText}>Mechanic is at your location</Text>
            </View>
          )}

          {!isArrived && (
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelText}>Cancel Emergency</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      )}

      {/* Request Bottom Sheet */}
      {showRequestSheet && (
        <Modal transparent animationType="none" visible={showRequestSheet} onRequestClose={closeRequestSheet}>
          <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={closeRequestSheet} />
          <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}>
            <View style={styles.sheetHandle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.sheetTitle}>Request Assistance</Text>
              <Text style={styles.sheetSubtitle}>Fill in your details so we can help you faster.</Text>

              <Text style={styles.fieldLabel}>Vehicle Type <Text style={styles.required}>*</Text></Text>
              <View style={styles.vehicleRow}>
                {VEHICLE_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.vehicleBtn, vehicleType === type && styles.vehicleBtnActive]}
                    onPress={() => {
                      setVehicleType(type);
                      setVehicleUnit("");
                      setShowSuggestions(false);
                      setFilteredSuggestions([]);
                    }}
                  >
                    <Text style={[styles.vehicleBtnText, vehicleType === type && styles.vehicleBtnTextActive]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Vehicle Model / Unit <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.textInput}
                value={vehicleUnit}
                onChangeText={handleVehicleUnitChange}
                onFocus={handleVehicleUnitFocus}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                placeholder="e.g. Honda Click 125i, Toyota Vios"
                placeholderTextColor="#aaa"
              />
              {showSuggestions && (
                <View style={styles.suggestionsContainer}>
                  {filteredSuggestions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={styles.suggestionItem}
                      onPress={() => handleSelectSuggestion(item)}
                    >
                      <Text style={styles.suggestionText}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={styles.fieldLabel}>Problem Type <Text style={styles.required}>*</Text></Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setShowProblemDropdown(!showProblemDropdown)}>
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

              <Text style={styles.fieldLabel}>Problem Photo <Text style={styles.optional}>(optional)</Text></Text>
              <TouchableOpacity style={styles.imageUploadBtn} onPress={pickImage}>
                {problemImage ? (
                  <Image source={{ uri: problemImage }} style={styles.previewImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderText}>Tap to upload photo</Text>
                  </View>
                )}
              </TouchableOpacity>
              {problemImage && (
                <TouchableOpacity onPress={() => setProblemImage(null)}>
                  <Text style={styles.removeImage}>Remove photo</Text>
                </TouchableOpacity>
              )}

              <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
                <TouchableOpacity style={styles.cancelBtn} onPress={handleBack}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmRequest}>
                  <Text style={styles.confirmBtnText}>Confirm Request</Text>
                </TouchableOpacity>
              </View>
              <View style={{ height: 30 }} />
            </ScrollView>
          </Animated.View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

export default CustomerLocation;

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

  // ✅ Zoom to My Location Button
  zoomButton: {
    position: "absolute",
    bottom: 110,
    right: 20,
    backgroundColor: "#fff",
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 5,
  },
  zoomButtonText: {
    fontSize: 22,
  },

  // Pulse animation
  waitingOverlay: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center", paddingHorizontal: 30,
  },
  pulseContainer: {
    width: 120, height: 120, justifyContent: "center", alignItems: "center", marginBottom: 28,
  },
  pulseRing: {
    position: "absolute", width: 120, height: 120, borderRadius: 60,
    backgroundColor: "#2F398A", opacity: 0.5,
  },
  pulseCenter: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "#2F398A", alignItems: "center", justifyContent: "center",
    shadowColor: "#2F398A", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10, elevation: 8,
  },
  waitingTitle: { fontSize: 20, fontWeight: "700", color: "#fff", marginBottom: 8, textAlign: "center" },
  waitingText: { textAlign: "center", color: "rgba(255,255,255,0.75)", fontSize: 14, marginBottom: 24, lineHeight: 20 },
  cancelWaitingButton: {
    backgroundColor: "rgba(255,255,255,0.15)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.4)",
    paddingHorizontal: 32, paddingVertical: 12, borderRadius: 10,
  },
  cancelWaitingText: { color: "#fff", textAlign: "center", fontWeight: "600", fontSize: 14 },

  // Bottom Info Panel
  bottomInfo: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#2F398A", borderTopLeftRadius: 25, borderTopRightRadius: 25,
    padding: 20, elevation: 6,
  },
  statusHeader: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  infoTitle: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  infoSubtitle: { fontSize: 13, textAlign: "center", color: "#DFE2FF", marginBottom: 14 },
  horizontalLine: { width: "100%", height: 1, backgroundColor: "rgba(255,255,255,0.2)", marginBottom: 14 },

  // Mechanic avatar
  mechanicRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  avatarCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center",
    marginRight: 14, borderWidth: 2, borderColor: "rgba(255,255,255,0.3)",
  },
  mechanicDetails: { flex: 1 },
  mechanicName: { fontSize: 16, fontWeight: "bold", color: "#FFB856" },
  mechanicShop: { fontSize: 13, color: "#FFFFFF", paddingBottom: 2, marginTop: 2 },
  mechanicPhone: { fontSize: 13, color: "#DFE2FF", marginTop: 2 },

  // Arrived banner
  arrivedBanner: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(74,222,128,0.15)", borderRadius: 10, borderWidth: 1,
    borderColor: "rgba(74,222,128,0.4)", paddingVertical: 12, marginTop: 4,
  },
  arrivedBannerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#4ade80", marginRight: 8 },
  arrivedBannerText: { color: "#4ade80", fontSize: 14, fontWeight: "700" },

  cancelButton: {
    marginTop: 10, backgroundColor: "#b63232", borderRadius: 10,
    paddingVertical: 12, alignItems: "center", justifyContent: "center",
  },
  cancelText: { color: "#fff", fontSize: 15, fontWeight: "600" },

  // Sheet
  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 0, maxHeight: "90%",
    shadowColor: "#000", shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 20,
  },
  sheetHandle: { width: 40, height: 4, backgroundColor: "#ddd", borderRadius: 2, alignSelf: "center", marginBottom: 16 },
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
    paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: "#333", backgroundColor: "#fafafa",
  },
  textArea: { height: 80, textAlignVertical: "top" },
  dropdown: {
    borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "#fafafa",
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  dropdownText: { fontSize: 14, color: "#333" },
  dropdownArrow: { fontSize: 12, color: "#888" },
  dropdownList: { borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10, marginTop: 4, backgroundColor: "#fff", overflow: "hidden" },
  dropdownItem: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  dropdownItemActive: { backgroundColor: "#eef0fb" },
  dropdownItemText: { fontSize: 14, color: "#333" },
  dropdownItemTextActive: { color: "#2F398A", fontWeight: "600" },
  imageUploadBtn: { borderWidth: 1.5, borderColor: "#e0e0e0", borderRadius: 10, overflow: "hidden", backgroundColor: "#fafafa" },
  imagePlaceholder: { height: 100, alignItems: "center", justifyContent: "center" },
  imagePlaceholderText: { fontSize: 13, color: "#aaa" },
  previewImage: { width: "100%", height: 160, resizeMode: "cover" },
  removeImage: { fontSize: 13, color: "#e74c3c", marginTop: 6, textAlign: "right" },
  confirmBtn: {
    flex: 1, backgroundColor: "#2F398A", borderRadius: 12, paddingVertical: 14, alignItems: "center",
  },
  confirmBtnText: { color: "#fff", fontWeight: "600" },
  cancelBtn: {
    flex: 1, borderWidth: 1, borderColor: "#2F398A", borderRadius: 12,
    paddingVertical: 14, alignItems: "center", backgroundColor: "#fff",
  },
  cancelBtnText: { color: "#2F398A", fontWeight: "600" },
  backButton: {
    position: "absolute", top: 50, left: 20,
    backgroundColor: "#fff", width: 45, height: 45, borderRadius: 25,
    justifyContent: "center", alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 3,
  },
  suggestionsContainer: {
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginTop: 4,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  suggestionItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  suggestionText: {
    fontSize: 14,
    color: "#333",
  },
});