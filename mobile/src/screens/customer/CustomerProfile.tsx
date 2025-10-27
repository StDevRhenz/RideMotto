import { StyleSheet, Text, TouchableOpacity, ActivityIndicator, Alert, View, TextInput} from "react-native";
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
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

    <View style={styles.container}>
      <Text>Name</Text>
      <Text>First Name</Text>
      <TextInput
      style={styles.input}
      placeholderTextColor="black"
      placeholder="name"

      />



      <Text>Last Name</Text>
      <TextInput
       style={styles.input}
      />

      <Text>Contact Number</Text>
      <TextInput
       style={styles.input}
      />

      <Text>Email</Text>
      <TextInput
       style={styles.input}
       />

      <Text>Change Password</Text>
      <TextInput
       style={styles.input}
      />

      <TouchableOpacity
      style={styles.Save}
      >
        <Text style={styles.SaveText}>Save</Text>
      </TouchableOpacity>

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

    </View>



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
  Save: {
    backgroundColor: '#F9833A',
    color: 'F9833A',
    alignItems: 'center',
    width: '50%',
    borderRadius: 7,
    paddingVertical: 10,
    paddingHorizontal: 50,

  },
  SaveText: {
    color: 'white',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: 'black',
    // paddingVertical: 0,
  },

    inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    color: '#6B7280',
  },
  logoutText: {
    color: '#991b1b',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 16,
  },

  
});
