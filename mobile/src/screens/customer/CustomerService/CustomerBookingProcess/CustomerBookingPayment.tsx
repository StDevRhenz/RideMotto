import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import StepIndicator from "../../../component/StepIndicator";

import Backbuttonicon from '../../../../../assets/icons/backButton.svg'
import Xbutton from '../../../../../assets/icons/xicon.svg';
import Gcash from '../../../../../assets/images/jicas.jpeg';

const CustomerBookingPayment = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const pricetopay = [ {id: "1", price: "800" },   ];

  return (
    <View style={styles.container}>
      <View style={styles.UpperSection}>
       <View style={{ flexDirection: 'row', alignContent: 'space-between', justifyContent: 'space-between', width: '100%', height: 40, marginBottom: 50, marginTop: 20 }} >
          <TouchableOpacity onPress={() => navigation.goBack()}>
              <Backbuttonicon style={{ width: 20, height: 20 }}  />
          </TouchableOpacity> 
          <TouchableOpacity onPress={() =>
              // navigation.reset({
              //   index: 0,
              //   routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
              // })
              navigation.pop(2)//aysuon mamaya
            }>
              <Xbutton style={{ width: 20, height: 20 }}  />
          </TouchableOpacity> 
       </View>
      </View>
        <Text style={styles.texttopay1} >Scan to pay</Text>
        {pricetopay.map((pricetopay) => (
          <Text key={pricetopay.id} style={styles.texttopay2} >Amount: PHP {pricetopay.price}</Text>
        ))}
        <View style={styles.gcashcontainer}>
          <Image source={Gcash} style={styles.image} />
        </View>
        <View style={styles.stickybottom}>
          <View style={styles.progresscontainer}>
            <View style={styles.progressStep1} />
            <View style={styles.progressStep2} />
            <View style={styles.progressStep3} />
          </View>
          <View style={styles.buttoncontainer} >
            <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('CustomerBookingStatus')}
          >

            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
          </View>
        </View>
      
    </View>
  );
};

export default CustomerBookingPayment;

const styles = StyleSheet.create({
  container: {
    flex: 1,
   backgroundColor: '#FFFFFF',
  },
  UpperSection: {
    
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
    
  },
  gcashcontainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '55%',
  },
  image: {
    width: 300,
    height: 450,
    borderRadius: 10,
    marginVertical: 20,
    resizeMode: 'cover',
  },
  buttonContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    gap: 10,
  },
  texttopay1: {
    fontSize: 20, 
    fontWeight: '800', 
    color: '#2F398A', 
    textAlign: 'center', 
    marginBottom: 5
  },
  texttopay2: {
    fontSize: 16, 
    fontWeight: '600', 
    color: '#2F398A', 
    textAlign: 'center'
  },
  buttoncontainer: {
    alignItems: 'center', 
    marginTop: 10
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
    backgroundColor: '#2F398A',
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
  stickybottom: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    zIndex: 1,
    elevation: 1,
  },
});
