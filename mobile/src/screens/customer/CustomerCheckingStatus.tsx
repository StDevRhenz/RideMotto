// #2 eto na ung part if Service Completed or Failed

import React, {useCallback} from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  BackHandler,
  ScrollView, // added
  Alert,
} from 'react-native';

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Trench from "../../../assets/icons/trench.svg";
import Man from "../../../assets/icons/man.svg";
import Date from "../../../assets/icons/date.svg";
import Bookmark from "../../../assets/icons/bookmark.svg";
import Rectangle from "../../../assets/icons/topRec.png";

const CustomerCheckingStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'History' } }],
        });
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );

  // default handler (you can override by passing a different onPress to the const below)
  const defaultCancel = () => {
    navigation.navigate("CustomerPending");
  }

  // confirmation alert before cancelling
  const confirmCancel = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel the booking?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes, cancel', style: 'destructive', onPress: defaultCancel },
      ],
      { cancelable: true }
    );
  };
  // const button so you can change navigation elsewhere
  const CancelBookingButton: React.FC<{ onPress?: () => void }> = ({ onPress }) => (
    <TouchableOpacity style={styles.completeButton} onPress={onPress ?? confirmCancel}>
      <Text style={styles.completeButtonText}>Cancel Booking</Text>
    </TouchableOpacity>
  );
  
  return (
    <View style={{ flex: 1 }}>
      <Image
        source={Rectangle}
        style={{ width: '100%', height: 50 }}
        resizeMode="cover"
      />


      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>

          {/* Service Summary (two white cards, rows with icon + label/value) */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Service Summary</Text>

            <View style={styles.rowItem}>
              <Trench width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Service Booked</Text>
                {/* kailangan ng item.service_name*/}
                <Text style={styles.valueText}>Scooter Promo — PMS Package</Text>
                {/* <Text style={styles.smallText}>Inclusions: 115cc to 150</Text> */}
              </View>
            </View>

            <View style={styles.rowItem}>
              <Man width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Mechanic</Text>
                {/*kailangan ng item.mechanic_firstname && item.mechanic_lastname*/}
                <Text style={styles.valueText}>Kean Santos</Text>
                <Text style={styles.smallText}>617 Motorparts and Accessories</Text>
              </View>
            </View>

            <View style={styles.rowItem}>
              <Date width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Date</Text>
                {/*kailangan ng item.schedule_date */}
                <Text style={styles.valueText}>December 25, 2025</Text>
              </View>
            </View>

            <View style={styles.rowItem}>
              <Bookmark width={32} height={32} />
              <View style={styles.rowText}>
                <Text style={styles.labelText}>Refund</Text>
                {/* eto wala muna */}
                <Text style={styles.valueText}>P800</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={[styles.cardTitle, { marginBottom: 8 }]}>Important Notice</Text>
            <Text style={styles.cardSubtitle}>
              Refunds will be processed within 3–5 business days and sent to your chosen payment method. If applicable, you’ll receive a refund of P800. Please note that some bookings may be non-refundable once the service is confirmed.
            </Text>

            <View style={{ height: 12 }} />

            <Text style={styles.cardSubtitle}>
              Your assigned mechanic will also be notified right away.
            </Text>

            <View style={{ height: 12 }} />

            <Text style={[styles.cardSubtitle, { fontWeight: '700', color: '#b91c1c' }]}>
              This action can’t be undone. Please make sure you want to continue.
            </Text>
          </View>

          {/* use the const and pass your own onPress when needed (default shows confirmation) */}
          <CancelBookingButton />

        </View>
      </ScrollView>
    </View>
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
    // marginLeft: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  userinfo:{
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

  // reused modal styles for small label/value rows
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
