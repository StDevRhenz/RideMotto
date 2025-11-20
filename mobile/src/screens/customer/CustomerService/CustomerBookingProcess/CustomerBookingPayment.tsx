import { StyleSheet, Text, TouchableOpacity, Image, View } from 'react-native';
import React, { useEffect, useState } from 'react';

import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import { createAppointment } from '../../../../services/workingservice.Service';
import { getUserSession } from "../../../../utils/authStorage";


import Backbuttonicon from '../../../../../assets/icons/backButton.svg'
import Xbutton from '../../../../../assets/icons/xicon.svg';
import Gcash from '../../../../../assets/images/jicas.jpeg';
import { ICreateAppointmentRequest } from '../../../../types/serviceInterface';

const CustomerBookingPayment = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingPayment'>>();
  const { service, selectedMechanic, selectedDate, price } = route.params;
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Record<string, string> | null>(null);


  useEffect(() => {
    const fetchUser = async () => {
      const session = await getUserSession();
      console.log("Logged-in user data:", session);
      setUser(session);
    };

    fetchUser();
  }, []);



  const sendData = async () => {
    if (!user) {
      console.log("User not loaded yet");
      return;
    }

    try {
      if (!service?.service_id) return;

      setLoading(true);

      const appointmentPayload: ICreateAppointmentRequest = {
        customer_id: Number(user.user_id),
        service_id: service.service_id,
        mechanic_id: selectedMechanic?.user_id,
        scheduled_date: selectedDate,
      };

      console.log("User session:", user);
      console.log("Customer ID:", user?.user_id);

      const response = await createAppointment(appointmentPayload);

      setLoading(false);

      if (response.error) {
        console.log("Failed to create appointment:", response.error);
        return;
      }

      console.log("Appointment created:", response);
      navigation.navigate('CustomerBookingStatus');

    } catch (error: any) {
      setLoading(false);
      console.log("Error creating appointment:", error.message);
    }
  };



  return (
    <View style={styles.container}>
      <View style={styles.UpperSection}>
        <View
          style={{
            flexDirection: 'row',
            width: '100%',
            height: 40,
            justifyContent: 'space-between',
            marginBottom: 50,
            marginTop: 20
          }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Backbuttonicon style={{ width: 20, height: 20 }} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.pop(2)}>
            <Xbutton style={{ width: 20, height: 20 }} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.texttopay1}>Scan to pay</Text>

      <Text style={styles.texttopay2}>Amount: PHP {price}</Text>

      <View style={styles.gcashcontainer}>
        <Image source={Gcash} style={styles.image} />
      </View>

      <View style={styles.stickybottom}>
        <View style={styles.progresscontainer}>
          <View style={styles.progressStep1} />
          <View style={styles.progressStep2} />
          <View style={styles.progressStep3} />
        </View>

        <View style={styles.buttoncontainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={sendData}>
            <Text style={styles.buttonText}>Done</Text>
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
  upperbuttons:{
    flexDirection: 'row',
    width: '100%',
    height: 40,
    justifyContent: 'space-between',
    marginBottom: 50,
    marginTop: 20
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
    marginTop: -40,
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
