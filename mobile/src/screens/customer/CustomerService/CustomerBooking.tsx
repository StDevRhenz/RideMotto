// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React, { useEffect, useState,  } from 'react';


// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerBooking = () => {
  
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style={styles.container}>
      <Text>Scooter Promo</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('PaymentTabnavigator')}
      >
        <Text style={styles.buttonText}>RESERVE</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

export default CustomerBooking

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
})