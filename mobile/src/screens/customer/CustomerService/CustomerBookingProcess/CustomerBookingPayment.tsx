import { StyleSheet, Text, TouchableOpacity, Image, View, ScrollView, Alert } from 'react-native';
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
      setLoading(false);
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

    if (paymentMethod === 'Gcash' && !proofImage) {
      return alert("Please upload proof of payment.");
    }

    Alert.alert(
      "Confirm Booking",
      "Are you sure all the information provided is correct? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: async () => {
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

              if (response.error) {
                return console.log("Failed to create appointment:", response.error);
              }

              navigation.navigate('CustomerBookingStatus', { paymentMethod, service });
            } catch (error: any) {
              setLoading(false);
              console.log("Error creating appointment:", error.message);
            }
          },
        },
      ],
      { cancelable: false }
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Backbuttonicon width={24} height={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.pop(2)}>
            <Xbutton width={24} height={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.payment}>
          <Text style={styles.headerTitle}>Payment</Text>
        </View>

        {paymentMethod === "Gcash" && (
          <View style={styles.content}>
            <View style={styles.paymentCard}>
              <Text style={styles.sectionLabel}>Gcash Payment</Text>
              <Text style={styles.amountLabel}>Amount to Pay</Text>
              <Text style={styles.amount}>₱{service.price}</Text>

              {/* QR Code */}
              <View style={styles.qrWrapper}>
                <Image source={Gcash} style={styles.qrImage} />
                <Text style={styles.qrHint}>Scan the QR code to pay</Text>
              </View>

              {/* Proof Upload */}
              <View style={styles.proofSection}>
                <Text style={styles.proofLabel}>Upload Payment Proof</Text>
                
                {proofImage ? (
                  <View style={styles.proofWrapper}>
                    <Image source={{ uri: proofImage }} style={styles.proofThumbnail} />
                    <TouchableOpacity 
                      style={styles.changeBtn}
                      onPress={pickImage}
                    >
                      <Text style={styles.changeBtnText}>Change</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={styles.uploadBtn}
                    onPress={pickImage}
                  >
                    <Text style={styles.uploadBtnText}>+ Upload Proof of Payment</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}

        {paymentMethod === "Cash" && (
          <View style={styles.content}>
            <View style={styles.cashCard}>
              <Logo width={80} height={80} />
              <Text style={styles.cashTitle}>Booking Received</Text>
              <Text style={styles.cashSubtitle}>
                Your reservation is being processed. We'll notify your mechanic right away. Expect approval within 24 hours between 5:00 AM - 5:00 PM.
              </Text>
              <View style={styles.cashInfo}>
                <Text style={styles.cashInfoText}>Check your history for updates!</Text>
              </View>
            </View>
          </View>
        )}

        {/* Spacer */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.bottomBar}>
        <View style={styles.progressBar}>
          <View style={styles.progressFilled} />
          <View style={styles.progressFilled} />
          <View style={styles.progressEmpty} />
        </View>

        <TouchableOpacity 
          style={[styles.actionBtn, loading && styles.actionBtnDisabled]}
          onPress={sendData}
          disabled={loading}
        >
          <Text style={styles.actionBtnText}>
            {loading ? 'Processing...' : 'Complete'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomerBookingPayment;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  scrollContent: { 
    paddingBottom: 20, 
    paddingHorizontal: 16 
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 28,
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },

  // Content
  content: {
    paddingHorizontal: 4,
  },

  // Gcash Payment Card
  paymentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 6,
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#2F398A',
    marginBottom: 28,
  },

  // QR Section
  qrWrapper: {
    alignItems: 'center',
    marginBottom: 32,
  },
  qrImage: {
    width: 200,
    height: 280,
    borderRadius: 12,
    marginBottom: 12,
  },
  qrHint: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },

  // Proof Section
  proofSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 20,
  },
  proofLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 14,
  },
  proofWrapper: {
    alignItems: 'center',
  },
  proofThumbnail: {
    width: 140,
    height: 140,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  changeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2F398A',
  },
  changeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F398A',
  },
  uploadBtn: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#2F398A',
    borderRadius: 10,
    alignItems: 'center',
  },
  uploadBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },

  // Cash Payment Card
  cashCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cashTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2F398A',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  cashSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  cashInfo: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  cashInfoText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },

  // Bottom Bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  progressFilled: {
    flex: 1,
    height: 6,
    backgroundColor: '#2F398A',
    borderRadius: 3,
  },
  progressEmpty: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
  },

  // Action Button
  actionBtn: {
    backgroundColor: '#2F398A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionBtnDisabled: {
    opacity: 0.6,
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  payment: {
    alignItems: 'center',
    marginBottom: 16
  }
});