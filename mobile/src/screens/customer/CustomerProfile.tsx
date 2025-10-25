import { StyleSheet, Text, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { removeUserSession, getUserSession } from "../../utils/authStorage";


const CustomerProfile = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    const checkSession = async () => {
      const session = await getUserSession();
      if (!session) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }]
        });
        return;
      }
      setUser(session);
    };
    checkSession();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      await removeUserSession();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }]
      });
    } catch (error) {
      Alert.alert("Error", "Hindi ma-logout. Check your Internet Connection");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Customer Profile</Text>
      {user && (
        <>
          <Text>Name: {user.userName}</Text>
          <Text>Email: {user.userEmail}</Text>
          <Text>Role: {user.userRole}</Text>
        </>
      )}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#991b1b" />
        ) : (
          <Text style={styles.logoutText}>Logout</Text>
        )}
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
