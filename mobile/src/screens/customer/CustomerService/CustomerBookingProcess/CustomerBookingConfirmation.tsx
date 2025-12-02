import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import React, { useEffect } from 'react';

// For Screen Navigation
import { RootStackParams } from '../../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

// Icons
import PriceIcon from '../../../../../assets/icons/priceicon.svg';
import DateIcon from '../../../../../assets/icons/dateicon.svg';
import MechanicChosenIcon from '../../../../../assets/icons/mechanicchosenicon.svg';
import ServiceBookedIcon from '../../../../../assets/icons/servicebookedicon.svg';
import Xbutton from '../../../../../assets/icons/xicon.svg';
import { useAuthStore } from '../../../../store/useAuthStore';

const CustomerBookingConfirmation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingConfirmation'>>();
  const { service, selectedMechanic, selectedDate, selectedTime, paymentMethod } = route.params;
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);

  useEffect(() => {
    const user = useAuthStore.getState().user;
    console.log("Logged-in user data from Zustand:", user);
    if (user) setUser(user);
  }, []);

  const userInfoClick = async () => {
    //Di ko maayos eh HAHAHHa
    navigation.reset({
      index: 0,
      routes: [{ name: "CustomerTabs", params: { screen: "Profile" } }],
    });
  };

  const handleNext = () => {
  console.log("Selected payment method:", paymentMethod);
  console.log("User phone:", user?.phone);
    if (paymentMethod === "Gcash" && !user?.phone) {
      alert("Please set your mobile number before proceeding.");
      return;
    }

    navigation.navigate('CustomerBookingPayment', {
      service,
      selectedMechanic,
      selectedDate,
      selectedTime,
      paymentMethod,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header} >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ alignSelf: 'flex-end', marginBottom: 8 }}
        >
          <Xbutton width={20} height={20} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          REVIEW AND CONFIRM
        </Text>
      </View>
        {/* User Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          {/* gusto ko na ciclick ung userInfoClick kapag may * yng mobile number */}
            <TouchableOpacity
              style={styles.infoCard}
              onPress={() => {
                if (paymentMethod == "Gcash" && !user?.phone) {
                  userInfoClick();
                }
              }}
            >
            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>
                  {user?.firstname} {user?.lastname}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>
                Mobile Number
                {paymentMethod === "Gcash" && !user?.phone && (
                  <Text style={styles.required}> *</Text>
                )}
              </Text>
              <Text style={styles.infoValue}>
                {user?.phone || "Not set"}
              </Text>
              </View>
            </View>
            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Address</Text>
                <Text style={styles.infoValue}>
                  {user?.address || "Not set"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Booking Summary Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Summary</Text>
          
          <View style={styles.summaryCard}>
            {/* Service */}
            <View style={styles.summaryItem}>
              <ServiceBookedIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Service Booked</Text>
                <Text style={styles.summaryValue}>{service.name}</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Mechanic */}
            <View style={styles.summaryItem}>
              <MechanicChosenIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Mechanic</Text>
                <Text style={styles.summaryValue}>
                  {selectedMechanic ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}` : "Any Available"}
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

            {/* Price */}
            <View style={styles.summaryItem}>
              <PriceIcon width={24} height={24} />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryLabel}>Total Price</Text>
                <Text style={styles.summaryValuePrice}>₱{service.price}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Spacer for sticky bottom */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Sticky Bottom */}
      <View style={styles.bottomBar}>
        <View style={styles.progressBar}>
          <View style={styles.progressFilled} />
          <View style={styles.progressEmpty} />
          <View style={styles.progressEmpty} />
        </View>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={handleNext}
        >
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

  // Header
  header: {
    // flexDirection: 'row',
    // justifyContent: 'space-between',
    // alignItems: 'center',
    flexDirection: 'column',
    marginBottom: 28,
    paddingHorizontal: 4,
    

  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2F398A',
  },

  // Sections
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

  // Info Card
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
  infoIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    marginRight: 12,
    flexShrink: 0,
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

  // Summary Card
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

  // Bottom Bar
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

  // Button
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