import { StyleSheet, Text, TouchableOpacity, Image, View, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import { createAppointment } from '../../../../services/workingservice.Service';
import { getUserSession } from "../../../../utils/authStorage";

import Logo from '../../../../../assets/icons/Logo.svg';
import Backbuttonicon from '../../../../../assets/icons/backButton.svg';
import Xbutton from '../../../../../assets/icons/xicon.svg';
import Gcash from '../../../../../assets/images/jicas.jpeg';
import { ICreateAppointmentRequest } from '../../../../types/serviceInterface';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerBookingPayment = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingPayment'>>();
  const { service, selectedMechanic, selectedDate, selectedTime, paymentMethod } = route.params;

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Record<string, string> | null>(null);
  const [proofImage, setProofImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const session = await getUserSession();
      setUser(session);
    };
    fetchUser();
  }, []);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) return alert("Permission required!");

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (result.canceled) return;

    const selectedImage = result.assets[0];

    if (selectedImage.fileSize && selectedImage.fileSize > 5 * 1024 * 1024) {
      return alert("Image is too large. Max 5MB allowed.");
    }

    setProofImage(selectedImage.uri);
  };

  const sendData = async () => {
    if (!user) return;
    if (paymentMethod === 'Gcash' && !proofImage) 
      return alert("Please upload proof of payment.");

    try {
      if (!service?.service_id) return;
      setLoading(true);

      const appointmentPayload: ICreateAppointmentRequest = {
        customer_id: Number(user.user_id),
        service_id: service.service_id,
        mechanic_id: selectedMechanic?.user_id,
        schedule_date: selectedDate,
        schedule_time: selectedTime,
        payment_method: paymentMethod,
        proof_image_url: proofImage || undefined,
      };

      const response = await createAppointment(appointmentPayload);
      setLoading(false);

      if (response.error) 
        return console.log("Failed to create appointment:", response.error);

      navigation.navigate('CustomerBookingStatus', { paymentMethod, service });

    } catch (error: any) {
      setLoading(false);
      console.log("Error creating appointment:", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Backbuttonicon style={{ width: 24, height: 24 }} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.pop(2)}>
            <Xbutton style={{ width: 24, height: 24 }} />
          </TouchableOpacity>
        </View>

    
        {/* Conditional Proof of Payment */}
        {paymentMethod === "Gcash" && (
          <View style={styles.proofContainer}>
              {/* Title & Amount */}
          <Text style={styles.texttopay1}>Scan to pay</Text>
          <Text style={styles.texttopay2}>Amount: PHP {service.price}</Text>

          {/* Gcash Image */}
          <View style={styles.gcashcontainer}>
            <Image source={Gcash} style={styles.image} />
          </View>


            {proofImage ? (
              <>
                <Image source={{ uri: proofImage }} style={styles.proofImage} />
                <TouchableOpacity onPress={pickImage}>
                  <Text style={styles.changeText}>Change Image</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                <Text style={styles.uploadButtonText}>Upload Proof of Payment</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {paymentMethod === "Cash" && (
          <View style={styles.proofContainer}>
          <View style={styles.content}>
          <Logo width={90} height={90} style={{ marginBottom: 16, }} />
          <Text style={styles.title}>Your Booking Is Being Processed</Text>
          <Text style={styles.subtitle}>
            We're in the process of your reservation and we'll notify your mechanic. Expect your reservation to be approved within the day between the time period of 5:00 AM till 5:00 PM. Check your history for updates.
          </Text>
        </View>
          </View>
        )}

        {/* Extra spacing so sticky bottom doesn't overlap */}
        <View style={{ height:120 }} />
      </ScrollView>

      {/* Sticky Bottom remains untouched */}
      <View style={styles.stickybottom}>
        <View style={styles.progresscontainer}>
          <View style={styles.progressStep1} />
          <View style={styles.progressStep2} />
          <View style={styles.progressStep3} />
        </View>

        <View style={styles.buttoncontainer}>
          <TouchableOpacity style={styles.button} onPress={sendData}>
            <Text style={styles.buttonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CustomerBookingPayment;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingBottom: 20, paddingHorizontal: 20 },
  headerButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, marginBottom: 20 },
  gcashcontainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  image: { width: 200, height: 350, borderRadius: 10, resizeMode: 'cover' },
  texttopay1: { fontSize: 22, fontWeight: '800', color: '#2F398A', textAlign: 'center', marginBottom: 5 },
  texttopay2: { fontSize: 16, fontWeight: '600', color: '#2F398A', textAlign: 'center' },
  proofContainer: { alignItems: 'center', marginVertical: 20 },
  proofImage: { width: 200, height: 200, borderRadius: 12, borderWidth: 1, borderColor: '#ccc' },
  changeText: { textAlign: 'center', marginTop: 8, fontSize: 14, color: '#2F398A', fontWeight: '500' },
  uploadButton: { paddingVertical: 12, paddingHorizontal: 20, backgroundColor: '#2F398A', borderRadius: 8, alignItems: 'center' },
  uploadButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  buttoncontainer: { alignItems: 'center', marginTop: 10 },
  button: { backgroundColor: '#2F398A', paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center', borderRadius: 8, width: 300 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  progresscontainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressStep1: { backgroundColor: '#2F398A', height: 8, width: '30%', borderRadius: 4 },
  progressStep2: { backgroundColor: '#2F398A', height: 8, width: '30%', borderRadius: 4 },
  progressStep3: { backgroundColor: '#DFE2FF', height: 8, width: '30%', borderRadius: 4 },
  stickybottom: { position: 'absolute', bottom: 25, left: 0, right: 0, zIndex: 1, elevation: 1 },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#2F398A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    lineHeight: 20,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
