import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import StepIndicator from "../../../component/StepIndicator";

import Gcash from '../../../../../assets/images/jicas.jpeg';

const CustomerBookingPayment = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.backButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>


        <TouchableOpacity
          style={[styles.button, styles.exitButton]}
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
            })
          }
        >
          <Text style={styles.buttonText}>X</Text>
        </TouchableOpacity>

      </View>

      <Text style={styles.title}>Payment via GCash</Text>
      <Image source={Gcash} style={styles.image} resizeMode="contain" />

      <StepIndicator currentStep={2} />

      <TouchableOpacity
        style={[styles.button, styles.nextButton]}
        onPress={() => navigation.navigate('CustomerBookingStatus')}
      >
        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CustomerBookingPayment;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginVertical: 10,
  },
  image: {
    width: 300,
    height: 300,
    borderRadius: 10,
    marginVertical: 20,
  },
  buttonContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  exitButton: {
    backgroundColor: '#ef4444',
  },
  backButton: {
    backgroundColor: '#3b82f6',
  },
  nextButton: {
    backgroundColor: '#3b82f6',
    marginTop: 30,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
