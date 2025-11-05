import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View } from 'react-native';
import React, { useEffect, useState } from 'react';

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
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Hello Welcome, {user?.firstname}</Text>

        <Image source={Rhenz} style={styles.image} />

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('CustomerLocation')}
        >
          <Text style={styles.buttonText}>
            Stranded? We’ll send help to your location.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('CustomerService')}
        >
          <Text style={styles.buttonText}>Book Service</Text>
        </TouchableOpacity>

        <Text style={styles.subTitle}>Available Services</Text>
        {[...Array(10)].map((_, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.cardText}>Service Option {i + 1}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 25, //import for other screens pala
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  image: {
    width: 200,
    height: 160,
    borderRadius: 10,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#f3f4f6',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    width: '100%',
  },
  cardText: {
    fontSize: 16,
    color: '#111827',
  },
});
