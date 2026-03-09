import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  BackHandler,
} from "react-native";
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRoute, RouteProp } from '@react-navigation/native';
import Check from "../../../../assets/icons/check.svg";
import LogoRider from "../../../../assets/logo/logoRider.svg";
import Rectangle from "../../../../assets/icons/topRec.png";
import { useAuthStore } from '../../../store/useAuthStore';

const CustomerServiceStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerServiceStatus'>>();
  const user = useAuthStore(state => state.user);

  const {
    tracking_id,
    payment_method,
    payment_status,
    mechanic_name,
    rescue_fee,
    service_fee,
  } = route.params;

  const rescueFeeNum = parseFloat(String(rescue_fee ?? 0)) || 0;
  const serviceFeeNum = parseFloat(String(service_fee ?? 0)) || 0;
  const totalFee = rescueFeeNum + serviceFeeNum;

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({ index: 0, routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }] });
        return true;
      });
      return () => backHandler.remove();
    }, [navigation])
  );

  const serviceCompleted = () => {
    navigation.reset({ index: 0, routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }] });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f0f0f0" }}>
      <Image source={Rectangle} style={{ width: '100%', height: 50 }} resizeMode="cover" />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* ✅ Header */}
        <View style={styles.cardCenter}>
          <Check width={100} height={60} style={{ marginBottom: 16 }} />
          <Text style={styles.completedTitle}>Service Completed</Text>
          <Text style={styles.completedSubtitle}>Your vehicle is ready to go</Text>
        </View>

        {/* ✅ Mechanic Card */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Mechanic</Text>
          <View style={styles.mechanicRow}>
            <LogoRider width={48} height={48} />
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={styles.mechanicName}>{mechanic_name || 'N/A'}</Text>
              <Text style={styles.mechanicShop}>617 MotorParts & Accessories</Text>
            </View>
          </View>
        </View>

        {/* ✅ Service Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Service Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Customer</Text>
            <Text style={styles.summaryVal}>{user?.userName || 'N/A'}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Payment Method</Text>
            <Text style={styles.summaryVal}>{payment_method || 'N/A'}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Payment Status</Text>
            <Text style={[
              styles.summaryVal,
              { color: payment_status === 'paid' ? '#16a34a' : '#ef4444', fontWeight: '700' }
            ]}>
              {payment_status === 'paid' ? 'Paid' : 'Unpaid'}
            </Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Rescue Fee</Text>
            <Text style={styles.summaryVal}>₱{rescueFeeNum.toFixed(2)}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Service Fee</Text>
            <Text style={styles.summaryVal}>₱{serviceFeeNum.toFixed(2)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: '#2F398A', height: 1.5 }]} />

          {/* ✅ Total */}
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { fontWeight: '700', color: '#2F398A', fontSize: 15 }]}>Total</Text>
            <Text style={[styles.summaryVal, { fontWeight: '700', color: '#2F398A', fontSize: 16 }]}>
              ₱{totalFee.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Tracking ID */}
        <Text style={styles.trackingId}>Tracking ID: #{tracking_id}</Text>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* ✅ Done Button */}
      <TouchableOpacity style={styles.completeButton} onPress={serviceCompleted}>
        <Text style={styles.completeButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CustomerServiceStatus;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  cardCenter: {
    backgroundColor: "#fff", borderRadius: 15, padding: 24, marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  completedTitle: { fontSize: 20, fontWeight: "700", color: "#2F398A", marginBottom: 6 },
  completedSubtitle: { fontSize: 14, color: "#6b7280" },
  card: {
    backgroundColor: "#fff", borderRadius: 15, padding: 20, marginBottom: 15,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  sectionLabel: {
    fontSize: 12, fontWeight: "600", color: "#9ca3af",
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 14,
  },
  mechanicRow: { flexDirection: "row", alignItems: "center" },
  mechanicName: { fontSize: 15, fontWeight: "700", color: "#111827" },
  mechanicShop: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  summaryRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingVertical: 10,
  },
  summaryKey: { fontSize: 14, color: "#6b7280" },
  summaryVal: { fontSize: 14, fontWeight: "600", color: "#111827" },
  divider: { height: 1, backgroundColor: "#f3f4f6" },
  trackingId: { textAlign: "center", fontSize: 12, color: "#9ca3af", marginTop: 4 },
  completeButton: {
    position: 'absolute', bottom: 30, left: 20, right: 20,
    backgroundColor: "#2F398A", borderRadius: 12,
    paddingVertical: 14, alignItems: "center", justifyContent: "center",
    elevation: 4,
  },
  completeButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});