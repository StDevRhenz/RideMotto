import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const MechanicReservation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mechanic Home to</Text>
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={() => {
          navigation.reset({
            index: 0,
            routes: [{ name: "Login" }],
          });
        }}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

export default MechanicReservation

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
  },
});
