//Review and Confirm #3
import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React, { useEffect, useState, } from 'react';

// For Screen Navigation (Important)
import { RootStackParams } from '../../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import StepIndicator from "../../../component/StepIndicator";

const CustomerBookingConfirmation = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <View style={styles.container} >

      <Text>Review and Confirm</Text>
      <Text>Aminin mo n ya</Text>

      <Text>Mechanic: </Text>
      <Text>Service Book: </Text>

      <Text></Text>
      <StepIndicator currentStep={1} />
      <Text></Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBookingPayment')}
      >

        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </View>
  )
}

export default CustomerBookingConfirmation

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 10,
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