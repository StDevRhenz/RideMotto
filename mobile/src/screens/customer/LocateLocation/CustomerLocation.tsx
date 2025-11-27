// #1 eto start maghahanapan na ung dalawa or tatlong user => Staff || mechanic => Customer

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  View,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { PROVIDER_DEFAULT, PROVIDER_GOOGLE, Marker, Polyline } from 'react-native-maps';
import * as Location from "expo-location";

import BackButton from "../../../../assets/icons/backButton.svg";
import LogoRider from "../../../../assets/logo/logoRider.svg";

// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCompanyLocation } from "./LocationHook";
import { requestAssistanceService } from "../../../services/trackingService";
import { useAuthStore } from '../../../store/useAuthStore';
import { useSocket } from "./useSocket";
// Get API key for Google map and Direction(optional)
// location = Longtitude and Latitude of the user

// for getting the user's current location
// import * as Location from "expo-location";

// export async function requestUserLocation() {
//   const { status } = await Location.requestForegroundPermissionsAsync();

//   if (status !== "granted") {
//     throw new Error("Permission to access location was denied");
//   }

//   const current = await Location.getCurrentPositionAsync({
//     accuracy: Location.Accuracy.High,
//   });

//   return current;
// }


//using socket.io or websocket
// request
// {
//   userid
//   longtitude
//   latitude
// }

// response
// {
//   status
// }

// 10 km in diameter
// radius for half diameter of a circle

const CustomerLocation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [showInfo, setShowInfo] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [showAssistance, setShowAssistance] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [hasPermission, setHasPermission] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [mechanicLocation, setMechanicLocation] = useState(null);
  const user = useAuthStore(state => state.user);
  
  // const setUser = useAuthStore(state => state.setUser);
  //customize hook
  const { location, loading, error } = useCompanyLocation();
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const { socket, isConnected, connectSocket, disconnectSocket } = useSocket();
  const [isWaitingForMechanic, setIsWaitingForMechanic] = useState(false);
  const [assignedMechanic, setAssignedMechanic] = useState(null);

  // hardCoded ung Initial Region
  const mapInitialRegion = {
    latitude: 14.5995,
    longitude: 120.9842,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };


  //Back Button handler
  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        disconnectSocket();
        backHandler.remove();
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );

  // const backButton = async () => {
  //   disconnectSocket();
  //   navigation.goBack();
  // }




  // useFocusEffect(
  //   useCallback(() => {
  //     // connectSocket(); // kapag pumunta sa screen, connect

  //     return () => {
  //       disconnectSocket(); // kapag umalis sa screen, disconnect
  //       console.log("Socket disconnected");
  //     };
  //   }, [])
  // );

  // UNIFIED DYNAMIC TRACKING
  useEffect(() => {
    let locationWatcher: Location.LocationSubscription | null = null;

    const simulanAngPagtukoyNgLokasyon = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setHasPermission(false);
        return;
      }

      setHasPermission(true);
      connectSocket()

      locationWatcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 1,
        },
        (bagonglocation) => {
          const bagongCoords = {
            latitude: bagonglocation.coords.latitude,
            longitude: bagonglocation.coords.longitude,
          };

          setUserLocation(bagongCoords);
          //kumukuha ng location ng userx
          console.log(bagongCoords);

          // ------------------------------------
          // DEFAULT ROUTE: USER → COMPANY only
          // (mechanic NOT used unless pin button clicked)
          // ------------------------------------
          if (location && !mechanicLocation) {
            setRouteCoords([
              bagongCoords,
              {
                latitude: location.location_latitude,
                longitude: location.location_longitude,
              }
            ]);
          }

          // ------------------------------------
          // IF mechanic exists (after pin click)
          // USER → MECHANIC becomes PRIORITY
          // ------------------------------------
          if (mechanicLocation) {
            setRouteCoords([
              bagongCoords,
              mechanicLocation
            ]);
          }

          // INITIAL CAMERA ANIMATION (only once)
          if (!hasAnimated && mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: bagongCoords.latitude,
                longitude: bagongCoords.longitude,
                latitudeDelta: 0.002,
                longitudeDelta: 0.002,
              },
              1000
            );
            setHasAnimated(true);
          }

          
          // REAL-TIME FOLLOW - Animation for getting the user Loc realtime
          // else if (mapRef.current) {
          //   mapRef.current.animateToRegion({
          //     latitude: bagongCoords.latitude,
          //     longitude: bagongCoords.longitude,
          //     latitudeDelta: 0.002,
          //     longitudeDelta: 0.002,
          //   });
          // }
        }
      );
    };

    simulanAngPagtukoyNgLokasyon();

    return () => {
      if (locationWatcher) locationWatcher.remove();
    };
  }, [location, mechanicLocation]);
  
  


  const handlePinLocation = async () => {
    if (!userLocation) {
      alert("User location not available yet!");
      return;
    }

    try {

      // console.log(`Ang current user ay si: ${user?.firstname}, ${user?.firstname}`);

      const requestData = {
        customer_id: Number(user?.user_id),
        customer_lat: userLocation.latitude,
        customer_long: userLocation.longitude,
        problem_description: "Need roadside assistance", // static muna
      }

      setIsWaitingForMechanic(true); 
      
      // const res = await requestAssistanceService(requestData);

      setAssignedMechanic(null);  
      
      
    } catch (error: any) {
      
    }

    
  };



  

  return (
  <SafeAreaView style={styles.container}>
    <MapView
      provider={PROVIDER_GOOGLE}
      ref={mapRef}
      style={{ flex: 1 }}
      showsUserLocation={true}
      initialRegion={mapInitialRegion}
    >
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

      {userLocation && routeCoords.length > 0 && (
        <Polyline
          coordinates={routeCoords}
          strokeColor="red"
          strokeWidth={2}
        />
      )}

    </MapView>
        

    {/*Back Button */}
    {/* <TouchableOpacity style={styles.backButton} onPress={backButton}>
      <BackButton width={40} height={30} />
    </TouchableOpacity> */}

    {/* Pin Button */}
    <TouchableOpacity style={styles.pinLocation} onPress={handlePinLocation}>
      <Text style={styles.pinText}>Pin this Location</Text>
    </TouchableOpacity>


    {isWaitingForMechanic && (
      <View style={styles.waitingOverlay}>
        <View style={styles.waitingCard}>
          <Text style={styles.waitingTitle}>Finding a Mechanic...</Text>
          <Text style={styles.waitingText}>
            Please wait while mechanics nearby are checking your request.
          </Text>
        </View>
      </View>
    )}

    {/* Eto ung data for shown mechanic matchmakinmg */}
    {showInfo && (
      <Animated.View style={[styles.bottomInfo, { transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.infoTitle}>Help is on the road — sit tight!</Text>
        <Text style={styles.infoSubtitle}>
          Almost there! Your mechanic is just around the corner.
        </Text>

        <View style={styles.horizontalLine} />

        <View style={styles.mechanicRow}>
          <View style={styles.mechanicDetails}>
            <Text style={styles.mechanicName}>Lorena Sanchez</Text>
            <Text style={styles.mechanicShop}>617 MotorParts & Accessories</Text>
            <Text style={styles.mechanicPhone}>09123456789</Text>
          </View>
          <LogoRider style={styles.logo} />
        </View>

        {/* Cancel Emergency Button */}
        <TouchableOpacity style={styles.cancelButton} onPress={handlePinLocation}>
          <Text style={styles.cancelText}>Cancel Emergency</Text>
        </TouchableOpacity>

        {/* for testing button next status */}
        {/* <TouchableOpacity style={styles.nextButton} onPress={nextButton}>
          <Text style={styles.cancelText}>Next (testing Status Only)</Text>
        </TouchableOpacity> */}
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
    // justifyContent: "flex-start",
    // alignItems: "center",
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
},


});
