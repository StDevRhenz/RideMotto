//Frontpage ng Book Service #1

import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React, { useEffect, useState,  } from 'react';


// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerService = () => {
  
  //magagamit mo to to take and give parameters to other screen
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style={styles.container} >

      <Text></Text>
      <Text>Pumili ka</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBooking')}
      >
        <Text style={styles.buttonText}>Rhenz</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBooking')}
      >
        <Text style={styles.buttonText}>CVT PROMO SERVICE</Text>
      </TouchableOpacity>

    </SafeAreaView>
  )
}

export default CustomerService

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#007BFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginVertical: 10,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});