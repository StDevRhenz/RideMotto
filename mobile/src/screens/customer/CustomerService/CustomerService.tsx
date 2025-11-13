//Frontpage ng Book Service #1

import { StyleSheet, Text, TouchableOpacity, Image, View, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';


// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
// import service1 from '../../../../assets/images/service1.png';
// import service2 from '../../../../assets/images/service2.png';
// import service3 from '../../../../assets/images/service3.png';
// import service4 from '../../../../assets/images/service4.png'; 
// import service5 from '../../../../assets/images/service5.png';
// import service6 from '../../../../assets/images/service6.png';
import BackButton from "../../../../assets/icons/backButton.svg";

import { getServices } from '../../../services/workingservice.Service';
import { Service, ISelectServiceResponse } from '../../../types/serviceInterface';

const CustomerService = () => {
  //magagamit mo to to take and give parameters to other screen
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res: ISelectServiceResponse = await getServices();
        if (res.services) {
          setServices(res.services);
        } else {
          setServices([]);
        }
      } catch (error: any) {
        console.error('Error fetching services:', error.message || error);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const goBack = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
    });
  };

  
  const renderItem = ({ item }: { item: Service }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CustomerBooking', { serviceId: item.service_id! })}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e6e6e6' }]}>
          <Text style={{ color: '#777', fontWeight: '600' }}>{item.name}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <BackButton width={40} height={30} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading services...</Text>
      ) : (
      <FlatList
        data={services}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.service_id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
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
    height: 70, // compact height
    padding: 12,
  
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 24, // balances the back icon space
  },
  card: {
    // flex: 1,                    // remove flex:1 here
    width: '100%',                // make card stretch so child image can be 100%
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
    // Back Button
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
});