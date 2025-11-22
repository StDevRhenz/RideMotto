import { StyleSheet, Text, TouchableOpacity, View, BackHandler } from 'react-native';
import React, { useCallback } from 'react';
import { useFocusEffect, useNavigation, useRoute, RouteProp  } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import StepIndicator from '../../../component/StepIndicator';
import Backbuttonicon from '../../../../../assets/icons/backButton.svg'
import Xbutton from '../../../../../assets/icons/xicon.svg';

const CustomerBookingStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const pricepayed = [ {id: "1", price: "900" },   ];
    const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingStatus'>>();
    const { paymentMethod, service } = route.params;

  //para pag nag back si user gamit ang back button ng navigator bar, sa home pa din babalik
  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );




  //onPress={() =>
  //navigation.reset({
  // index: 0,
  // routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
  //})
  //}
  return (
  <View style={styles.container}>
           {paymentMethod === "Cash" && (
            <View style={styles.PaymentMessageContainer}>
              <Text style={styles.PaymentMessageText1}>Pending Confirmation!</Text>
              <Text style={styles.PaymentMessageText2}>
                Our staff is currently verifying your schedule and Approval will come soon. For any instances of rejection you may reschedule.
              </Text>
              <Text style={styles.PaymentMessageText3}>
                Your service request will be reviewed. You can check the status of your schedule in your history. Please prepare the exact amount of <Text style={{fontWeight: 800}}>₱{service.price}</Text> for cash payment upon your arrival at our branch.
              </Text>
            </View>
          )}    

          {paymentMethod === "Gcash" && (
            <View style={styles.PaymentMessageContainer}>
              <Text style={styles.PaymentMessageText1}>Pending Payment!</Text>
              <Text style={styles.PaymentMessageText2}>
                We are verifying your payment of ₱{service.price}. Please wait while we confirm it.
              </Text>
              <Text style={styles.PaymentMessageText3}>
                Your service request has been received. You can check its status in your history.
              </Text>
            </View>
          )}
   
    <View style={styles.stickybottom}>
      <View style={styles.progresscontainer}>
        <View style={styles.progressStep1} />
        <View style={styles.progressStep2} />
        <View style={styles.progressStep3} />
      </View>
      <View style={styles.buttoncontainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
            })
          }
        >
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
    
  </View>

  );
};

export default CustomerBookingStatus;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
  },
  PaymentMessageContainer:{
    alignItems: 'center', 
    marginBottom: 45, 
    marginTop: 150, 
    paddingHorizontal: 20, 
    height: '65%'
  },
  PaymentMessageText1:{
    fontSize: 20, 
    fontWeight: '800', 
    color: '#2F398A', 
    textAlign: 'center', 
    marginBottom: 40
  },
  PaymentMessageText2:{
    fontSize: 15, 
    fontWeight: '600', 
    color: '#2F398A', 
    textAlign: 'center', 
    marginBottom: 20
  },
  PaymentMessageText3:{
    fontSize: 15, 
    fontWeight: '600', 
    color: '#2F398A', 
    textAlign: 'center', 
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
    fontSize: 16 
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
    backgroundColor: '#2F398A',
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