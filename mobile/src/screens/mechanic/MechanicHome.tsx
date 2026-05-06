import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  Alert,
  TextInput,
  Image,
  ScrollView,
  Modal,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from 'react-native-maps';
import * as Location from "expo-location";
import { useMechanicSocket } from "./hooks/useMechanicSocket";
import LogoRider from "../../../assets/logo/logoRider.svg";
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import IP_ADDRESS from "../../api/IpAddress";
import { getDirections } from "../../services/directionService";

const BASE_URL = `${IP_ADDRESS}`;
const ROUTE_REFETCH_THRESHOLD_METERS = 20;

const computeEstimatedFee = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const distKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(50 + distKm * 20);
};

const MechanicHome = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [serviceFee, setServiceFee] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showPanelImage, setShowPanelImage] = useState(false);
  const userLocationRef = useRef(userLocation);
  const lastFetchCoordsRef = useRef<{ latitude: number; longitude: number } | null>(null);

  const {
    isSocketReady,
    customerRequests,
    activeCustomer,
    customerLocation,
    isOnTheWay,
    isArrived,
    completedFees,
    acceptRequest,
    finishJob,
    sendLocation,
    updateStatusArrived,
  } = useMechanicSocket();

  const activeCustomerRef = useRef(activeCustomer);

  useEffect(() => {
    if (activeCustomer) {
      setShowInfo(true);
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start();
    } else {
      setShowInfo(false);
    }
  }, [activeCustomer]);

  useEffect(() => {
    activeCustomerRef.current = activeCustomer;
  }, [activeCustomer]);

  useEffect(() => {
    userLocationRef.current = userLocation;
  }, [userLocation]);

  useEffect(() => {
    if (completedFees) setShowSummaryModal(true);
  }, [completedFees]);

  useEffect(() => {
    const getUserLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") { Alert.alert("Permission Denied", "Location permission is required"); return; }
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({ latitude: location.coords.latitude, longitude: location.coords.longitude });
    };
    getUserLocation();
  }, []);

  const fetchRoute = async () => {
    const currentActiveCustomer = activeCustomerRef.current;
    const currentUserLocation = userLocationRef.current;

    if (!currentActiveCustomer || !currentUserLocation) {
      setRouteCoords([]);
      return;
    }

    const route = await getDirections(
      { latitude: currentUserLocation.latitude, longitude: currentUserLocation.longitude },
      { latitude: currentActiveCustomer.lat, longitude: currentActiveCustomer.lng }
    );

    setRouteCoords(route.length > 0 ? route : [
      { latitude: currentUserLocation.latitude, longitude: currentUserLocation.longitude },
      { latitude: currentActiveCustomer.lat, longitude: currentActiveCustomer.lng },
    ]);
  };

  useEffect(() => {
    fetchRoute();
  }, [activeCustomer, userLocation]);

  // Fit map to show both user and customer markers
  useEffect(() => {
    if (activeCustomer && userLocation && mapRef.current) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: userLocation.latitude, longitude: userLocation.longitude },
          { latitude: activeCustomer.lat, longitude: activeCustomer.lng }
        ],
        { edgePadding: { top: 80, right: 80, bottom: 300, left: 80 }, animated: true }
      );
    }
  }, [activeCustomer, userLocation]);

  useEffect(() => {
    let locationWatcher: Location.LocationSubscription | null = null;
    const startLocationTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      locationWatcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 1 },
        async (locationUpdate) => {
          const coords = { latitude: locationUpdate.coords.latitude, longitude: locationUpdate.coords.longitude };
          setUserLocation(coords);
          if (isOnTheWay && isSocketReady) sendLocation(coords.latitude, coords.longitude);

          const currentActiveCustomer = activeCustomerRef.current;
          const currentUserLocation = userLocationRef.current;
          const shouldRefetch = !lastFetchCoordsRef.current || (() => {
            const R = 6371000;
            const dLat = ((coords.latitude - lastFetchCoordsRef.current!.latitude) * Math.PI) / 180;
            const dLng = ((coords.longitude - lastFetchCoordsRef.current!.longitude) * Math.PI) / 180;
            const a =
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos((lastFetchCoordsRef.current!.latitude * Math.PI) / 180) *
              Math.cos((coords.latitude * Math.PI) / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
            const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return distance > ROUTE_REFETCH_THRESHOLD_METERS;
          })();

          if (currentActiveCustomer && currentUserLocation && shouldRefetch) {
            lastFetchCoordsRef.current = coords;
            const route = await getDirections(
              { latitude: coords.latitude, longitude: coords.longitude },
              { latitude: currentActiveCustomer.lat, longitude: currentActiveCustomer.lng }
            );
            setRouteCoords(route.length > 0 ? route : [
              { latitude: coords.latitude, longitude: coords.longitude },
              { latitude: currentActiveCustomer.lat, longitude: currentActiveCustomer.lng },
            ]);
          }

          if (!hasAnimated && mapRef.current) {
            mapRef.current.animateToRegion({ ...coords, latitudeDelta: 0.002, longitudeDelta: 0.002 }, 1000);
            setHasAnimated(true);
          }
        }
      );
    };
    startLocationTracking();
    return () => { if (locationWatcher) locationWatcher.remove(); };
  }, [isOnTheWay, isSocketReady, hasAnimated]);

  const handleAcceptRequest = (customer: any) => {
    if (!isSocketReady) { Alert.alert("Connection Error", "Socket not ready. Please try again."); return; }
    try {
      setShowRequestModal(false);
      setSelectedRequest(null);
      setShowPanelImage(false);
      acceptRequest(customer);
    } catch (error) {
      Alert.alert("Error", "Failed to accept job. Please try again.");
    }
  };

  const handleFinishJob = () => {
    if (!isSocketReady) { Alert.alert("Connection Error", "Socket not ready."); return; }
    setShowPaymentModal(true);
  };

  const handleUpdateStatusArrived = () => {
    try {
      updateStatusArrived();
    } catch (error) {
      Alert.alert("Error", "Failed to mark as arrived. Please try again.");
      console.error("Update status error:", error);
    }
  };

  const handleCenterOnMe = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        { ...userLocation, latitudeDelta: 0.002, longitudeDelta: 0.002 },
        800
      );
    }
  };

  const handleNavigate = () => {
    if (activeCustomer) {
      const url = `google.navigation:q=${activeCustomer.lat},${activeCustomer.lng}`;
      Linking.openURL(url).catch(() => {
        Alert.alert("Error", "Could not open Google Maps. Please install Google Maps.");
      });
    }
  };

  const handleSubmitPayment = () => {
    if (paymentStatus === 'paid') {
      if (!serviceFee || serviceFee.trim() === '' || parseFloat(serviceFee) < 0) {
        Alert.alert("Error", "Please enter a valid service fee.");
        return;
      }
    }
    const finalServiceFee = paymentStatus === 'unpaid' ? '0' : serviceFee;
    setShowPaymentModal(false);
    finishJob({
      paymentMethod,
      paymentStatus,
      serviceFee: finalServiceFee,
      mechanicLat: userLocation?.latitude,
      mechanicLng: userLocation?.longitude,
    });
    Animated.timing(slideAnim, { toValue: 300, duration: 400, useNativeDriver: true }).start();
    setTimeout(() => {
      setPaymentMethod('cash');
      setPaymentStatus('unpaid');
      setServiceFee('');
      setHasAnimated(false); // Reset for next job
    }, 500);
  };

  const estimatedFee = selectedRequest && userLocation
    ? computeEstimatedFee(userLocation.latitude, userLocation.longitude, selectedRequest.lat, selectedRequest.lng)
    : null;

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
        initialRegion={{ latitude: 14.5995, longitude: 120.9842, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
      >
        {customerLocation && (
          <Marker coordinate={customerLocation} title={activeCustomer?.problem || "Customer Location"} pinColor="red" />
        )}
        {routeCoords.length > 0 && <Polyline coordinates={routeCoords} strokeColor="red" strokeWidth={3} />}
      </MapView>

      {/* Center on Me Button */}
      <TouchableOpacity style={styles.centerButton} onPress={handleCenterOnMe}>
        <Text style={styles.centerButtonText}>📍</Text>
      </TouchableOpacity>

      {/* Navigate Button */}
      {activeCustomer && (
        <TouchableOpacity style={styles.navigateButton} onPress={handleNavigate}>
          <Text style={styles.navigateButtonText}>🧭</Text>
        </TouchableOpacity>
      )}

      {/* Customer Request Cards */}
      {customerRequests.length > 0 && !showInfo && (
        <View style={styles.requestsContainer}>
          {customerRequests.map((req, idx) => (
            <TouchableOpacity
              key={req.customerId || idx}
              style={styles.requestCard}
              onPress={() => { setSelectedRequest(req); setShowRequestModal(true); }}
              activeOpacity={0.85}
            >
              <View style={styles.requestInfo}>
                {req.customerName && (
                  <Text style={styles.requestCustomerName}>{req.customerName}</Text>
                )}
                <Text style={styles.requestTitle}>
                  {req.vehicleType || 'Vehicle'}{req.vehicleUnit ? ` — ${req.vehicleUnit}` : ''}
                </Text>
                <Text style={styles.requestDetails}>{req.problemType || req.problem}</Text>
                <Text style={styles.requestDistance}>{req.distance?.toFixed(2) || "N/A"} km away</Text>
              </View>
              <View style={styles.requestRightCol}>
                {req.problemImageUrl ? (
                  <Image source={{ uri: BASE_URL + req.problemImageUrl }} style={styles.requestThumb} />
                ) : (
                  <View style={styles.requestThumbPlaceholder} />
                )}
                <View style={styles.viewDetailsBtn}>
                  <Text style={styles.viewDetailsBtnText}>View</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Active Customer Bottom Panel */}
      {showInfo && activeCustomer && (
        <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>

          {/* Row 1: Logo + Customer Name + toggle */}
          <View style={styles.panelHeaderRow}>
            <LogoRider width={44} height={44} style={{ marginRight: 10 }} />
            <Text style={[styles.customerNameText, { flex: 1 }]}>
              {activeCustomer.customerName || 'Customer'}
            </Text>
            {activeCustomer.problemImageUrl && (
              <TouchableOpacity
                style={styles.toggleImageBtn}
                onPress={() => setShowPanelImage(prev => !prev)}
              >
                <Text style={styles.toggleImageBtnText}>
                  {showPanelImage ? 'Hide Photo' : 'View Photo'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Collapsible Image */}
          {showPanelImage && activeCustomer.problemImageUrl && (
            <Image
              source={{ uri: BASE_URL + activeCustomer.problemImageUrl }}
              style={styles.activeProblemImage}
            />
          )}

          <View style={styles.panelDivider} />

          {/* Info Grid */}
          <View style={styles.infoGrid}>
            <View style={styles.infoGridItem}>
              <Text style={styles.infoGridLabel}>VEHICLE</Text>
              <Text style={styles.infoGridValue}>
                {activeCustomer.vehicleType || 'N/A'} — {activeCustomer.vehicleUnit || 'N/A'}
              </Text>
            </View>
            <View style={styles.infoGridItem}>
              <Text style={styles.infoGridLabel}>PROBLEM</Text>
              <Text style={styles.infoGridValue}>{activeCustomer.problemType || 'N/A'}</Text>
            </View>
            {activeCustomer.problem && activeCustomer.problemType && activeCustomer.problem !== activeCustomer.problemType && (
              <View style={styles.infoGridItemFull}>
                <Text style={styles.infoGridLabel}>DESCRIPTION</Text>
                <Text style={styles.infoGridValue}>{activeCustomer.problem}</Text>
              </View>
            )}
            {userLocation && (
              <View style={styles.infoGridItem}>
                <Text style={styles.infoGridLabel}>EST. RESCUE FEE</Text>
                <Text style={[styles.infoGridValue, { color: '#a5b4fc' }]}>
                  ₱{computeEstimatedFee(userLocation.latitude, userLocation.longitude, activeCustomer.lat, activeCustomer.lng)}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.panelDivider} />

          {/* Buttons — hidden kapag bukas ang Payment Modal */}
          {!showPaymentModal && !isArrived && (
            <TouchableOpacity style={styles.arrivedButton} onPress={handleUpdateStatusArrived}>
              <Text style={styles.buttonText}>Mark as Arrived</Text>
            </TouchableOpacity>
          )}
          {!showPaymentModal && isArrived && (
            <View style={styles.arrivedBadge}>
              <Text style={styles.arrivedBadgeText}>Arrived at Customer Location</Text>
            </View>
          )}
          {!showPaymentModal && isArrived && (
            <TouchableOpacity style={styles.finishButton} onPress={handleFinishJob}>
              <Text style={styles.buttonText}>Finish Job</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      )}

      {/* Request Details Modal */}
      <Modal
        visible={showRequestModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRequestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.requestModalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.requestModalTitle}>Customer Request</Text>

              {selectedRequest?.customerName && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Customer</Text>
                  <Text style={styles.infoValue}>{selectedRequest.customerName}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Vehicle</Text>
                <Text style={styles.infoValue}>
                  {selectedRequest?.vehicleType || 'N/A'} — {selectedRequest?.vehicleUnit || 'N/A'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Problem</Text>
                <Text style={styles.infoValue}>{selectedRequest?.problemType || 'N/A'}</Text>
              </View>
              {selectedRequest?.problem && selectedRequest?.problem !== selectedRequest?.problemType && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Details</Text>
                  <Text style={styles.infoValue}>{selectedRequest.problem}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Distance</Text>
                <Text style={styles.infoValue}>{selectedRequest?.distance?.toFixed(2) || 'N/A'} km away</Text>
              </View>

              {estimatedFee !== null && (
                <View style={styles.estimatedFeeBox}>
                  <Text style={styles.estimatedFeeLabel}>Estimated Rescue Fee</Text>
                  <Text style={styles.estimatedFeeAmount}>₱{estimatedFee}</Text>
                  <Text style={styles.estimatedFeeHint}>Base ₱50 + ₱20/km</Text>
                </View>
              )}

              <Text style={[styles.infoLabel, { marginTop: 16 }]}>Problem Photo</Text>
              {selectedRequest?.problemImageUrl ? (
                <Image
                  source={{ uri: BASE_URL + selectedRequest.problemImageUrl }}
                  style={styles.requestModalImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.noImageBox}>
                  <Text style={styles.noImageText}>No photo uploaded</Text>
                </View>
              )}
              <View style={{ height: 16 }} />
            </ScrollView>

            <View style={styles.requestModalBtns}>
              <TouchableOpacity style={styles.declineModalBtn} onPress={() => setShowRequestModal(false)}>
                <Text style={styles.declineModalBtnText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.acceptModalBtn} onPress={() => handleAcceptRequest(selectedRequest)}>
                <Text style={styles.acceptModalBtnText}>Accept Job</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Payment Modal */}
      {showPaymentModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Payment Details</Text>

            <Text style={styles.modalLabel}>Payment Method</Text>
            <View style={styles.rowBtns}>
              <TouchableOpacity style={[styles.selectBtn, paymentMethod === 'cash' && styles.selectedBtn]} onPress={() => setPaymentMethod('cash')}>
                <Text style={[styles.selectBtnText, paymentMethod === 'cash' && styles.selectedBtnText]}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.selectBtn, paymentMethod === 'gcash' && styles.selectedBtn]} onPress={() => setPaymentMethod('gcash')}>
                <Text style={[styles.selectBtnText, paymentMethod === 'gcash' && styles.selectedBtnText]}>GCash</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Payment Status</Text>
            <View style={styles.rowBtns}>
              <TouchableOpacity style={[styles.selectBtn, paymentStatus === 'paid' && styles.selectedBtn]} onPress={() => setPaymentStatus('paid')}>
                <Text style={[styles.selectBtnText, paymentStatus === 'paid' && styles.selectedBtnText]}>Paid</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.selectBtn, paymentStatus === 'unpaid' && styles.selectedBtn]} onPress={() => setPaymentStatus('unpaid')}>
                <Text style={[styles.selectBtnText, paymentStatus === 'unpaid' && styles.selectedBtnText]}>Unpaid</Text>
              </TouchableOpacity>
            </View>

            {paymentStatus === 'paid' && (
              <>
                <Text style={styles.modalLabel}>Service Fee</Text>
                <Text style={styles.modalHint}>Labor/service charge ng mechanic</Text>
                <View style={styles.inputRow}>
                  <Text style={styles.pesoSign}>₱</Text>
                  <TextInput
                    style={styles.inputField}
                    value={serviceFee}
                    onChangeText={setServiceFee}
                    placeholder="0.00"
                    keyboardType="numeric"
                    returnKeyType="done"
                    maxLength={10}
                  />
                </View>
              </>
            )}

            <Text style={styles.modalLabel}>Rescue Fee</Text>
            <View style={styles.rescueFeeInfo}>
              <Text style={styles.rescueFeeFormula}>
                ₱{userLocation && activeCustomer
                  ? computeEstimatedFee(userLocation.latitude, userLocation.longitude, activeCustomer.lat, activeCustomer.lng)
                  : '...'}
              </Text>
            </View>

            <View style={[styles.rowBtns, { marginTop: 16 }]}>
              <TouchableOpacity style={[styles.selectBtn, { flex: 1, backgroundColor: '#ccc' }]} onPress={() => setShowPaymentModal(false)}>
                <Text style={[styles.selectBtnText, { color: '#333' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.selectBtn, { flex: 1, backgroundColor: '#2F398A' }]} onPress={handleSubmitPayment}>
                <Text style={[styles.selectBtnText, { color: '#fff' }]}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Summary Modal */}
      {showSummaryModal && completedFees && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.summaryIcon}>✓</Text>
            <Text style={styles.modalTitle}>Job Completed!</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Rescue Fee</Text>
              <Text style={styles.summaryValue}>₱{completedFees.rescue_fee.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Service Fee</Text>
              <Text style={styles.summaryValue}>₱{completedFees.service_fee.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { fontWeight: '700', color: '#2F398A' }]}>Total</Text>
              <Text style={[styles.summaryValue, { fontWeight: '700', color: '#2F398A', fontSize: 18 }]}>
                ₱{(completedFees.rescue_fee + completedFees.service_fee).toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity style={styles.doneButton} onPress={() => setShowSummaryModal(false)}>
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default MechanicHome;

const styles = StyleSheet.create({
  container: { flex: 1 },
  connectionBanner: {
    position: "absolute", top: 0, left: 0, right: 0,
    backgroundColor: "#FFA500", padding: 10, zIndex: 1000, alignItems: "center",
  },
  connectionText: { color: "#fff", fontSize: 14, fontWeight: "600" },

  // Request Cards
  requestsContainer: { position: "absolute", bottom: 70, left: 20, right: 20, maxHeight: 300 },
  requestCard: {
    backgroundColor: "#fff", padding: 14, borderRadius: 12, marginBottom: 10,
    flexDirection: "row", alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 5,
  },
  requestInfo: { flex: 1 },
  requestCustomerName: { fontSize: 13, fontWeight: '700', color: '#2F398A', marginBottom: 3 },
  requestTitle: { fontSize: 13, fontWeight: "600", color: "#333", marginBottom: 3 },
  requestDetails: { fontSize: 12, color: "#555", marginBottom: 3 },
  requestDistance: { fontSize: 12, color: "#666", fontWeight: "500" },
  requestRightCol: { alignItems: 'center', marginLeft: 10, gap: 6 },
  requestThumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#f3f4f6' },
  requestThumbPlaceholder: {
    width: 56, height: 56, borderRadius: 8, backgroundColor: '#f3f4f6',
  },
  viewDetailsBtn: { backgroundColor: '#2F398A', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  viewDetailsBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  // Bottom Info Panel
  bottomInfo: {
    position: "absolute", bottom: '8%', left: 0, right: 0,
    backgroundColor: "#2F398A", borderTopLeftRadius: 25, borderTopRightRadius: 25,
    padding: 20, elevation: 6,
  },
  panelHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10,
  },
  customerNameText: { fontSize: 15, fontWeight: '700', color: '#FFB856' },
  toggleImageBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  toggleImageBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  activeProblemImage: { width: '100%', height: 130, borderRadius: 10, marginBottom: 10, resizeMode: 'cover' },
  panelDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 10 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoGridItem: { width: '47%' },
  infoGridItemFull: { width: '100%' },
  infoGridLabel: { fontSize: 10, color: 'rgba(255,255,255,0.55)', marginBottom: 3, fontWeight: '700', letterSpacing: 0.5 },
  infoGridValue: { fontSize: 13, color: '#fff', fontWeight: '600' },
  arrivedButton: { marginTop: 10, backgroundColor: "#f59e0b", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  arrivedBadge: { marginTop: 10, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  arrivedBadgeText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  finishButton: { marginTop: 10, backgroundColor: "#FF6B6B", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },

  // Request Details Modal
  requestModalContent: {
    width: '92%', backgroundColor: '#fff', borderRadius: 16,
    padding: 20, maxHeight: '85%', elevation: 10,
  },
  requestModalTitle: { fontSize: 20, fontWeight: '700', color: '#2F398A', marginBottom: 16, textAlign: 'center' },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  infoLabel: { fontSize: 13, color: '#9ca3af', fontWeight: '600', flex: 1 },
  infoValue: { fontSize: 13, color: '#111827', fontWeight: '600', flex: 2, textAlign: 'right' },
  estimatedFeeBox: {
    backgroundColor: '#f0f4ff', borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: '#c7d2fe', marginVertical: 12, alignItems: 'center',
  },
  estimatedFeeLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  estimatedFeeAmount: { fontSize: 28, fontWeight: '800', color: '#2F398A' },
  estimatedFeeHint: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  requestModalImage: { width: '100%', height: 200, borderRadius: 12, marginTop: 8 },
  noImageBox: {
    width: '100%', height: 100, borderRadius: 12,
    backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginTop: 8,
  },
  noImageText: { fontSize: 13, color: '#9ca3af' },
  requestModalBtns: { flexDirection: 'row', gap: 10, marginTop: 16 },
  acceptModalBtn: { flex: 1, backgroundColor: '#2F398A', borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  acceptModalBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  declineModalBtn: {
    flex: 1, backgroundColor: '#f3f4f6', borderRadius: 10, paddingVertical: 13, alignItems: 'center',
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  declineModalBtnText: { color: '#6b7280', fontSize: 15, fontWeight: '600' },

  // Payment Modal
  modalOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', zIndex: 999,
  },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 14, padding: 24, alignItems: 'stretch', elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16, color: '#2F398A', textAlign: 'center' },
  modalLabel: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 4, color: '#333' },
  modalHint: { fontSize: 11, color: '#9ca3af', marginBottom: 6 },
  rowBtns: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  selectBtn: {
    flex: 1, backgroundColor: '#f3f4f6', borderRadius: 8,
    paddingVertical: 10, marginHorizontal: 4, alignItems: 'center',
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  selectedBtn: { backgroundColor: '#2F398A', borderColor: '#2F398A' },
  selectBtnText: { fontSize: 14, fontWeight: '600', color: '#2F398A' },
  selectedBtnText: { color: '#fff' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 4,
    backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8,
  },
  pesoSign: { fontSize: 18, color: '#2F398A', marginRight: 4 },
  inputField: { flex: 1, fontSize: 16, color: '#333', backgroundColor: 'transparent', paddingVertical: 0 },
  rescueFeeInfo: {
    backgroundColor: '#f0f4ff', borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: '#c7d2fe', marginBottom: 4,
  },
  rescueFeeText: { fontSize: 13, color: '#2F398A', fontWeight: '600' },
  rescueFeeFormula: { fontSize: 14, color: '#2F398A', fontWeight: '700' },
  summaryIcon: { fontSize: 40, textAlign: 'center', marginBottom: 8, color: '#2F398A' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  summaryLabel: { fontSize: 14, color: '#6b7280' },
  summaryValue: { fontSize: 15, fontWeight: '600', color: '#111827' },
  summaryDivider: { height: 1, backgroundColor: '#f3f4f6' },
  doneButton: { marginTop: 20, backgroundColor: '#2F398A', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  doneButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  // Floating Buttons
  centerButton: {
    position: 'absolute', bottom: 100, right: 20, width: 56, height: 56,
    borderRadius: 28, backgroundColor: '#fff', justifyContent: 'center',
    alignItems: 'center', elevation: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3,
  },
  centerButtonText: { fontSize: 24 },
  navigateButton: {
    position: 'absolute', bottom: 36, right: 20, width: 56, height: 56,
    borderRadius: 28, backgroundColor: '#fff', justifyContent: 'center',
    alignItems: 'center', elevation: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3,
  },
  navigateButtonText: { fontSize: 24 },
});