// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, Image, View, ImageBackground, ScrollView } from 'react-native';
import React, { useEffect, useState,  } from 'react';

import header from '../../../../assets/images/headerbooking.png';
// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const serviceinfo = [
  { id: "1", ServiceTitle: "Scooter Promo", inclusions: "PMS package includes: 115cc to 150cc", description: "Fuel Injector Cleaning, Throttle Body Cleaning, Change Oil Service Only, Fuel Filter Replacement, ECU Diagnose, Fault Code Removal, TPS/ISC Calibration, Air Box Cleaning, Engine Wash, CVT Cleaning, Change Gear Oil Service Only, Spark Plug Replacement", price: "₱800" },
]
const CustomerBooking = () => {
  
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
//onPress={() => navigation.navigate('PaymentTabnavigator')}
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          />
      <ImageBackground style={styles.headersection} source={header}> 
         <TouchableOpacity style={styles.backbuttonbackground} onPress={() => navigation.navigate('CustomerService' )} >
                  <Image source={require('../../../../assets/images/Back.png')} style={styles.backIcon}  />
                </TouchableOpacity>
        </ImageBackground>
      <View style={styles.booking} >
        {serviceinfo.map((service) => (
          <View key={service.id}>
            <Text style={styles.serviceTitle}>{service.ServiceTitle}</Text>
            <Text style={styles.serviceinclusion}>{service.inclusions}</Text>
            <Text style={styles.serviceDescription}>{service.description}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  )
}

export default CustomerBooking

const styles = StyleSheet.create({
  container: {
   
  },
   scrollContent: {
    flexGrow: 1,
    // paddingVertical: 20, eto isa pa to dahilan bat may padding ka
    // paddingHorizontal: 16 eto dahilan bat ka nagkakaroon ng padding sa left and right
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
  headersection: {
    height: 250,
    marginBottom: 0,

  },
  backbuttonbackground: {
    backgroundColor: '#2F398A',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: 40,
    marginLeft: 20,
    marginTop: 20,

  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  booking: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginTop: -40,
    padding: 20,
    width: '100%',
    height: '100%',
  },
  serviceTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 5,
  },
  serviceinclusion: {
    fontSize: 12,
    fontWeight: '400',
    marginBottom: 15,
    color: '#818181',
  },
  serviceDescription: {
    fontSize: 12,
    fontWeight: '400',
    marginBottom: 15,
  }
})