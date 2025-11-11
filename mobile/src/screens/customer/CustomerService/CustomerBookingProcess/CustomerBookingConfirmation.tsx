//Review and Confirm #3
import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React, { useEffect, useState, } from 'react';

// For Screen Navigation (Important)
import { RootStackParams } from '../../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import PriceIcon from '../../../../../assets/icons/priceicon.svg'
import DateIcon from '../../../../../assets/icons/dateicon.svg'
import MechanicChosenIcon from '../../../../../assets/icons/mechanicchosenicon.svg'
import ServiceBookedIcon from '../../../../../assets/icons/servicebookedicon.svg'
import Xbutton from '../../../../../assets/icons/xicon.svg';
import StepIndicator from "../../../component/StepIndicator";

const CustomerBookingConfirmation = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const bookingInfo = [ {id: "1", Servicebooked: "Scooter Promo", MechanicChosen: "Kean Santos", Datebooked: "December 25, 2029", price: "800" },   ];
  return (
    <View style={styles.container} >
      <View style={styles.UpperSection}>
       <View style={{ justifyContent: 'flex-end', alignItems: 'flex-end', width: '100%', height: 40, marginBottom: 50 }} >
        <TouchableOpacity onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
            })
          }>
            <Xbutton style={{ width: 20, height: 20 }}  />
          </TouchableOpacity> 
       </View>
        
        <Text style={styles.UpperText}>Review and Confirm</Text>
      </View>
      <View style={styles.containerbox}>
        {bookingInfo.map((bookingInfo) => (
                    <View key={bookingInfo.id}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }} >
                        <ServiceBookedIcon width={24} height={24}/> 
                        <View style={{ marginLeft: 20 }} >
                          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10, color: '#2F398A' }}>Service Booked</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600' }}>{bookingInfo.Servicebooked}</Text>
                        </View>
                      </View>
                      <View style={{ borderWidth: 1, borderColor: '#DFE2FF', marginVertical: 15 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MechanicChosenIcon width={24} height={24} />
                        <View style={{ marginLeft: 20 }}>
                          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10, color: '#2F398A' }}>Mechanic</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600' }}>{bookingInfo.MechanicChosen}</Text>
                        </View>
                      </View>
                      <View style={{ borderWidth: 1, borderColor: '#DFE2FF', marginVertical: 15 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <DateIcon width={24} height={24} />
                        <View style={{ marginLeft: 20 }}>
                          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10, color: '#2F398A' }}>Date</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600' }}>{bookingInfo.Datebooked}</Text>
                        </View>
                      </View>
                      <View style={{ borderWidth: 1, borderColor: '#DFE2FF', marginVertical: 15 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <PriceIcon width={24} height={24} />
                        <View style={{ marginLeft: 20 }}>
                          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10, color: '#2F398A' }}>Service Booked</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600' }}>P{bookingInfo.price}</Text>
                        </View>
                      </View>
                      <View style={{ borderWidth: 1, borderColor: '#DFE2FF', marginVertical: 15 }} />
                    </View>
                  ))}
      </View>

      

      <View style={styles.progresscontainer}>
        <View style={styles.progressStep1} />
        <View style={styles.progressStep2} />
        <View style={styles.progressStep3} />
      </View>
      <View style={{ alignItems: 'center', marginTop: 10 }} >
        <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('CustomerBookingPayment')}
      >

        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
      </View>
      
    </View>
  )
}

export default CustomerBookingConfirmation

const styles = StyleSheet.create({
  container: {
    flex: 1,

   
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 10,
  },
  button: {
    backgroundColor: '#2F398A',
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderRadius: 8,
    width: 300,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  UpperSection: {
    
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
    marginBottom: 20,
    
  },
  UpperText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#2F398A',
  },
  containerbox: {
    borderWidth: 1,
    borderColor: '#DFE2FF',
    borderRadius: 12,
    padding: 40,
    marginHorizontal: 20,
    marginBottom: 140,
    height: 380,
  },
  progresscontainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStep1: {
    backgroundColor: '#2F398A',
    height: 8,
    width: '30%',
    borderRadius: 4,
  },
  progressStep2: {
    backgroundColor: '#DFE2FF',
    height: 8,
    width: '30%', 
    borderRadius: 4,
  },
  progressStep3: {
    backgroundColor: '#DFE2FF',
    height: 8,
    width: '30%',
    borderRadius: 4,
  },
})