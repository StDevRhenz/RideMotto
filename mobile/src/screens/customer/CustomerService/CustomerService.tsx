// Mag addd ng panibagong Customer Services depende sa gusto ng user

//Frontpage ng Book Service #1

import { StyleSheet, Text, TouchableOpacity, Image, View, FlatList, RefreshControl} from 'react-native';
import React, { useEffect, useState } from 'react';

// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

// import BackButton from "../../../../assets/icons/backButton.svg";

import { getServices } from '../../../services/workingservice.Service';
import { Service, ISelectServiceResponse, IMechanic } from '../../../types/serviceInterface';
import IP_ADDRESS from "../../../api/IpAddress"; 
// import { getProducts } from '../../../services/productsService';
// import { Item } from 'react-native-paper/lib/typescript/components/Drawer/Drawer';

const BASE_URL = `${IP_ADDRESS}`;

const CustomerService = () => {
  //magagamit mo to to take and give parameters to other screen
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res: ISelectServiceResponse = await getServices();
        setServices(res.services ?? []);
      } catch (error: any) {
        console.error('Error fetching services:', error.message || error);
        setServices([]);
        setMechanics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // const user = useAuthStore.getState().user;
      // if (!user) throw new Error("User not found");

      // const productRes = await getProducts();
      // setProducts(productRes.products || []);

      const res: ISelectServiceResponse = await getServices();
      setServices(res.services ?? []);
      setMechanics(res.mechanics ?? []);
      console.log('Services from backend:', res);

    } catch (error) {
      console.log("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const bookingNext = (service: Service) => {
    navigation.navigate('CustomerBooking', { service });
  };

  const renderItem = ({ item }: { item: Service }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => bookingNext(item)} 
    >
      {item.image_url ? (
        <View style={styles.cardImageContainer}>
          <Image source={{ uri: `${BASE_URL}${item.image_url}` }} style={styles.cardImage} />
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>{item.name}</Text>
          </View>
        </View>
      ) : (
        <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e6e6e6' }]}>
          <Text style={{ color: '#777', fontWeight: '600' }}>{item.name}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  // const goBack = () => {
  //   navigation.reset({
  //     index: 0,
  //     routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
  //   });
  // };

  return (
    <SafeAreaView style={styles.container}>
      {/* <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <BackButton width={40} height={30} />
        </TouchableOpacity>
      </View> */}

      {loading ? (
        <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading services...</Text>
      ) : (
        <FlatList
          data={services}
          renderItem={renderItem}
          keyExtractor={(item) => String(item.service_id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            />
          }
          ListEmptyComponent={() => (
            <Text style={{ textAlign: 'center', marginTop: 20, color: '#777' }}>
              No services found
            </Text>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default CustomerService;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 70,
    padding: 12,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 24,
  },
  card: {
    width: '100%',                
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  backbuttonbackground: {
    backgroundColor: '#2F398A',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: 40,
  },
  backButton: {
    position: "absolute",
    top: 20,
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
    zIndex: 100,
  },
  cardImageContainer: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    overflow: 'hidden',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingVertical: 6,
    alignItems: 'center',
  },
  overlayText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});