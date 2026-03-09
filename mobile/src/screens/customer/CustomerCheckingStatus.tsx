import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  Alert,
} from 'react-native';

import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';

import Trench from "../../../assets/icons/trench.svg";
import Man from "../../../assets/icons/man.svg";
import DateIcon from "../../../assets/icons/date.svg";
import Bookmark from "../../../assets/icons/bookmark.svg";
import Rectangle from "../../../assets/icons/topRec.png";

import { IGetAppointmentUserResponse, IRequestCancellationRequest } from "../../types/serviceInterface";
import { cancelAppointment } from "../../services/workingservice.Service";
import { useAuthStore } from '../../store/useAuthStore';
import { SafeAreaView } from "react-native-safe-area-context";

const CustomerCheckingStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerCheckingStatus'>>();
  const { appointment, services } = route.params;
  const user = useAuthStore(state => state.user);
  

  // ✅ Compute total price from services array (multi-service support)
  const getTotalPrice = (): number => {
    if (Array.isArray(appointment.services) && appointment.services.length > 0) {
      return appointment.services.reduce((sum, s) => sum + (s.price ?? 0), 0);
    }
    return appointment.service_price ?? 0;
  };

  // ✅ Get display name — "Custom Package" if multiple services
  const getServiceDisplay = (): string => {
    if (Array.isArray(appointment.services) && appointment.services.length > 1) {
      return `Custom Package (${appointment.services.length} services)`;
    }
    return appointment.service_name ?? "N/A";
  };

  const formatPrice = (val: number) =>
    val.toLocaleString('en-PH', { minimumFractionDigits: 2 });

  const formatDate = (raw: string) => {
    return new Date(raw).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const defaultCancel = async (appointment: IGetAppointmentUserResponse) => {
    if (!user) {
      Alert.alert("Error", "User not loaded yet");
      return;
    }

    try {
      const appointmentCancellationPayload: IRequestCancellationRequest = {
        appointment_id: appointment.appointment_id,
        customer_id: Number(user.user_id),
      };

      const result = await cancelAppointment(appointmentCancellationPayload);

      if (result.error) {
        Alert.alert("Failed", result.error);
        return;
      }

      Alert.alert(
        "Request Submitted",
        result.message || "Your cancellation request has been submitted.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("CustomerPending", { appointment }),
          },
        ]
      );
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  const confirmCancel = (appointment: IGetAppointmentUserResponse) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel the booking?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes, cancel', style: 'destructive', onPress: () => defaultCancel(appointment) },
      ],
      { cancelable: true }
    );
  };

  const totalPrice = getTotalPrice();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Image
        source={Rectangle}
        style={{ width: '100%', height: 50 }}
        resizeMode="cover"
      />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Service Summary</Text>

              <View style={styles.rowItem}>
                <Trench width={32} height={32} />
                <View style={styles.rowText}>
                  <Text style={styles.labelText}>Service Booked</Text>
                  {services.length > 1 ? (
                    <>
                      <Text style={styles.valueText}>Custom Package ({services.length} services)</Text>
                      {services.map((s, i) => (
                        <Text key={i} style={styles.smallText}>
                          • {s.name} — ₱{s.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                        </Text>
                      ))}
                    </>
                  ) : (
                    <Text style={styles.valueText}>{services[0]?.name ?? appointment.service_name}</Text>
                  )}
                </View>
              </View>

            <View style={styles.rowItem}>
              <Man width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Mechanic</Text>
                <Text style={styles.valueText}>
                  {appointment.mechanic_firstname && appointment.mechanic_lastname
                    ? `${appointment.mechanic_firstname} ${appointment.mechanic_lastname}`
                    : "Any mechanic"}
                </Text>
                <Text style={styles.smallText}>617 Motorparts and Accessories</Text>
              </View>
            </View>

            <View style={styles.rowItem}>
              <DateIcon width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Date</Text>
                {/* ✅ Fixed: show schedule_date not created_at */}
                <Text style={styles.valueText}>{formatDate(appointment.schedule_date)}</Text>
              </View>
            </View>

            <View style={styles.rowItem}>
              <Bookmark width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Refund</Text>
                {/* ✅ Fixed: computed total from services array */}
                <Text style={styles.valueText}>₱{formatPrice(totalPrice)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={[styles.cardTitle, { marginBottom: 8 }]}>Important Notice</Text>
            <Text style={styles.cardSubtitle}>
              Refunds will be processed within 3–5 business days and sent to your chosen payment method. If applicable, you'll receive a refund of
              <Text style={{ textDecorationLine: 'underline' }}> ₱{formatPrice(totalPrice)}</Text>. Please note that some bookings may be non-refundable once the service is confirmed.
            </Text>

            <View style={{ height: 12 }} />

            <Text style={styles.cardSubtitle}>
              Your assigned mechanic will also be notified right away.
            </Text>

            <View style={{ height: 12 }} />

            <Text style={[styles.cardSubtitle, { fontWeight: '700', color: '#b91c1c' }]}>
              This action can't be undone. Please make sure you want to continue.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.completeButton}
            onPress={() => confirmCancel(appointment)}
          >
            <Text style={styles.completeButtonText}>Cancel Booking</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CustomerCheckingStatus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f0f0f0",
  },
  cardCenter: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowSpace: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  mechanicDetails: {
    marginLeft: 15,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  userinfo: {
    fontSize: 14,
    color: "#000000ff",
    marginTop: 2,
    fontWeight: "bold",
  },
  completeButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#2F398A",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  modalLabel: {
    fontWeight: '600',
    color: '#1e3a8a',
  },
  modalField: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  rowText: {
    marginLeft: 10,
    flex: 1,
  },
  labelText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '600',
  },
  valueText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '700',
    marginTop: 1,
  },
  smallText: {
    fontSize: 12,
    color: '#374151',
    marginTop: 1,
  },
});