import { StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import React, { useEffect, useState,  } from 'react';

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import Rhenz from '../../../assets/images/rhenz.jpeg';
import { getUserSession } from "../../utils/authStorage";

const CustomerHome = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [user, setUser] = useState<Record<string, string> | null>(null);


  useEffect(() => {
    const fetchUser = async () => {
      const session = await getUserSession();
      console.log("Logged-in user data:", session);
      setUser(session);
    };


    fetchUser();
  }, []);

  return (
    <SafeAreaView style={styles.container}>

      
      <Text style={styles.title}>Hello Welcome, {user?.firstname} </Text>
      
      <Image source={Rhenz} style={{width: 200, height: 160}} />

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerLocation')}
      >
        <Text style={styles.buttonText}>Stranded? We’ll send help to your location.</Text>
      </TouchableOpacity>

      <Text></Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerService')}
      >
        <Text style={styles.buttonText}>Book Service</Text>
      </TouchableOpacity>

      {/* wala pa. Soon Feature */}
      {/* <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBooking')}
      >
        <Text style={styles.buttonText}>Products</Text>
      </TouchableOpacity> */}



    </SafeAreaView>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
