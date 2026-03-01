import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import React from 'react';

import { RootStackParams } from '../../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import PriceIcon from '../../../../../assets/icons/priceicon.svg';
import DateIcon from '../../../../../assets/icons/dateicon.svg';
import MechanicChosenIcon from '../../../../../assets/icons/mechanicchosenicon.svg';
import ServiceBookedIcon from '../../../../../assets/icons/servicebookedicon.svg';
import Xbutton from '../../../../../assets/icons/xicon.svg';
import { useAuthStore } from '../../../../store/useAuthStore';

const CustomerBookingConfirmation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingConfirmation'>>();
  const { services, selectedMechanic, selectedDate, selectedTime, paymentMethod, price } = route.params;

  const user = useAuthStore(state => state.user);

  const isMultiple = services.length > 1;
  const serviceDisplayName = isMultiple
    ? `Custom Package (${services.length} services)`
    : (services[0]?.name ?? 'Unknown Service');

  const formatPrice = (val: number | string | undefined) => {
    const num = typeof val === 'string' ? parseFloat(val) : (val ?? 0);
    return isNaN(num) ? '₱0.00' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };

  const userInfoClick = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Profile' } }],
    });
  };

  const handleNext = () => {
    if (paymentMethod === 'Gcash' && !user?.phone) {
      alert('Please set your mobile number before proceeding.');
      return;
    }

    navigation.navigate('CustomerBookingPayment', {
      services,
      selectedMechanic,
      selectedDate,
      selectedTime,
      paymentMethod,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ alignSelf: 'flex-end', marginBottom: 8 }}>
            <Xbutton width={20} height={20} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>REVIEW AND CONFIRM</Text>
        </View>

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => {
              if (paymentMethod === 'Gcash' && !user?.phone) userInfoClick();
            }}
          >
            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{user?.firstname} {user?.lastname}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  Mobile Number
                  {paymentMethod === 'Gcash' && !user?.phone && (
                    <Text style={styles.required}> *</Text>
                  )}
                </Text>
                <Text style={[styles.infoValue, paymentMethod === 'Gcash' && !user?.phone && { color: '#EF4444' }]}>
                  {user?.phone || 'Not set'}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Address</Text>
                <Text style={styles.infoValue}>{user?.address || 'Not set'}</Text>
              </View>
            </View>
          </TouchableOpacity>

          {paymentMethod === 'Gcash' && !user?.phone && (
            <Text style={styles.hintText}>
              * Tap the Booking Details to update your mobile number for GCash payment.
            </Text>
          )}
        </View>

        {/* Service Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Summary</Text>
          <View style={styles.summaryCard}>

            {/* Service Booked */}
            <View style={styles.summaryItem}>
              <ServiceBookedIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Service Booked</Text>
                <Text style={styles.summaryValue}>{serviceDisplayName}</Text>
                {isMultiple && (
                  <View style={styles.serviceTagList}>
                    {services.map((s, i) => (
                      <View key={String(s.service_id ?? i)} style={styles.serviceTagRow}>
                        <Text style={styles.serviceTagName}>• {s.name}</Text>
                        <Text style={styles.serviceTagPrice}>{formatPrice(s.price)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Mechanic */}
            <View style={styles.summaryItem}>
              <MechanicChosenIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Mechanic</Text>
                <Text style={styles.summaryValue}>
                  {selectedMechanic
                    ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}`
                    : 'Any Available'}
                </Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Date & Time */}
            <View style={styles.summaryItem}>
              <DateIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Date & Time</Text>
                <Text style={styles.summaryValue}>{selectedDate}, {selectedTime}</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Payment Method */}
            <View style={styles.summaryItem}>
              <PriceIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Payment Method</Text>
                <Text style={styles.summaryValue}>{paymentMethod}</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Total Price */}
            <View style={styles.summaryItem}>
              <PriceIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Total Price</Text>
                <Text style={styles.summaryValuePrice}>{formatPrice(price)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Sticky Bottom */}
      <View style={styles.bottomBar}>
        <View style={styles.progressBar}>
          <View style={styles.progressFilled} />
          <View style={styles.progressEmpty} />
          <View style={styles.progressEmpty} />
        </View>
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextBtnText}>Next</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomerBookingConfirmation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'column',
    marginBottom: 28,
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2F398A',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  hintText: {
    marginTop: 8,
    fontSize: 12,
    color: '#EF4444',
    paddingHorizontal: 4,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  required: {
    color: '#EF4444',
    fontWeight: '700',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  summaryContent: {
    marginLeft: 16,
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  summaryValuePrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F398A',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  serviceTagList: {
    marginTop: 8,
    gap: 4,
  },
  serviceTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  serviceTagName: {
    fontSize: 13,
    color: '#4B5563',
    flex: 1,
  },
  serviceTagPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F398A',
    marginLeft: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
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
  nextBtn: {
    backgroundColor: '#2F398A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});