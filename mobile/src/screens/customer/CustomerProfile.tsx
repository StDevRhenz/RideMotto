import { StyleSheet, Text, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { removeUserSession } from "../../utils/authStorage";


const CustomerProfile = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [loading, setLoading] = useState(false);

    const logout = async () => {
      setLoading(true);
      try{
        await removeUserSession();
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login'}]
        });
      }catch (error){
        Alert.alert("Error", "Hindi ma-logout. Check you Internet Connection");
      }finally{
        setLoading(false);
      }



    }


  return (



    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Customer Profile</Text>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default CustomerProfile;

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
  logoutButton: {
    backgroundColor: '#fee2e2',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  logoutText: {
    color: '#991b1b',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 16,
  },
});
