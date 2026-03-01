// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, View, ScrollView, Image, Platform, Modal, RefreshControl } from 'react-native';
import React, { useState, useEffect } from 'react';

// Navigation
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Safe area + Calendar
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { Service, IMechanic } from '../../../types/serviceInterface';
import { getMechanics } from '../../../services/workingservice.Service';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

// Default image for Custom Package
import CustomizeServiceImage from "../../../../assets/images/customizeService.jpg";

import IP_ADDRESS from "../../../api/IpAddress";

const BASE_URL = `${IP_ADDRESS}`;

const CustomerBooking = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBooking'>>();
  const insets = useSafeAreaInsets();
  const RESERVE_BAR_HEIGHT = 100;

  const { services } = route.params;

  const totalPrice = services.reduce((sum, s) => {
    const p = typeof s.price === 'string' ? parseFloat(s.price) : (s.price ?? 0);
    return sum + (isNaN(p) ? 0 : p);
  }, 0);

  const primaryService: Service = services[0];
  const isMultiple = services.length > 1;

  const formatPrice = (price: string | number | undefined) => {
    if (price === undefined || price === null) return '';
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return isNaN(num) ? '' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };

  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedMechanic, setSelectedMechanic] = useState<IMechanic | null>(null);
  const [errorMsg, setErrorMsg] = useState<{ date?: boolean; time?: boolean; payment?: boolean }>({});
  const [time, setTime] = useState(new Date());
  const [show, setShow] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const SHIFT_START = 5;
  const SHIFT_END = 23;

  useEffect(() => {
    const fetchMechanics = async () => {
      setLoading(true);
      try {
        const mechanicsList = await getMechanics();
        setMechanics(mechanicsList);
      } catch (error: any) {
        console.error('Error fetching mechanics:', error.message || error);
        setMechanics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMechanics();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const mechanicsList = await getMechanics();
      setMechanics(mechanicsList);
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayString = formatDate(today);
  const currentMonthEnd = formatDate(
    new Date(today.getFullYear(), today.getMonth() + 1, 0)
  );

  const handleReserve = () => {
    const errors = {
      date: !selectedDate,
      time: !selectedTime,
      payment: !paymentMethod,
    };

    setErrorMsg(errors);
    if (errors.date || errors.time || errors.payment) return;

    navigation.navigate('CustomerBookingConfirmation', {
      services: services,
      selectedMechanic,
      selectedDate,
      selectedTime,
      price: totalPrice,
      paymentMethod,
    });
  };

  const onChange = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === 'dismissed') {
      setShow(false);
      return;
    }

    if (date) {
      const now = new Date();
      if (selectedDate === formatDate(now) && date < now) {
        alert('You cannot select a time earlier than now.');
        return;
      }

      const hours = date.getHours();
      if (hours < SHIFT_START || hours >= SHIFT_END) {
        const startLabel = `${SHIFT_START % 12 || 12}:00 ${SHIFT_START >= 12 ? 'PM' : 'AM'}`;
        const endLabel = `${SHIFT_END % 12 || 12}:00 ${SHIFT_END >= 12 ? 'PM' : 'AM'}`;
        alert(`Bookings are only allowed between ${startLabel} and ${endLabel}.`);
        return;
      }

      setShow(Platform.OS === 'ios');
      setTime(date);

      const displayHours = hours % 12 || 12;
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      setSelectedTime(`${displayHours}:${minutes} ${ampm}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: RESERVE_BAR_HEIGHT + insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headersection}>
          {isMultiple ? (
            <Image
              source={CustomizeServiceImage}
              style={styles.serviceImage}
              resizeMode="cover"
            />
          ) : primaryService?.image_url ? (
            <Image
              source={{ uri: `${BASE_URL}${primaryService.image_url}` }}
              style={styles.serviceImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImage}>
              <Text style={styles.noImageText}>No image available</Text>
            </View>
          )}

          {isMultiple && (
            <View style={styles.imageOverlay}>
            </View>
          )}
        </View>

        <View style={styles.booking}>

          {!isMultiple ? (
            <>
              <Text style={styles.serviceTitle}>{primaryService.name}</Text>
              {primaryService.description ? (
                <Text style={styles.serviceDescription}>{primaryService.description}</Text>
              ) : null}
            </>
          ) : (
            <>
              <Text style={styles.serviceTitle}>Custom Package</Text>
              <Text style={styles.serviceDescription}>
                {services.length} services selected
              </Text>

              {/* Service tags with price beside each name */}
              <View style={styles.serviceTagsContainer}>
                {services.map((s) => (
                  <View key={String(s.service_id)} style={styles.serviceTag}>
                    <Text style={styles.serviceTagName}>{s.name}</Text>
                    {s.price !== undefined && (
                      <Text style={styles.serviceTagPrice}>{formatPrice(s.price)}</Text>
                    )}
                  </View>
                ))}
              </View>

              {/* Subtotal row for multi-service */}
              <View style={styles.subtotalRow}>
                <Text style={styles.subtotalLabel}>Subtotal</Text>
                <Text style={styles.subtotalValue}>
                  ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </Text>
              </View>
            </>
          )}

          {/* ── Mechanic Picker ── */}
          <View style={styles.mechanicSection}>
            <Text style={styles.sectionLabel}>Choose Mechanic</Text>
            <TouchableOpacity style={styles.selectButton} onPress={() => setModalVisible(true)}>
              <Text style={styles.selectButtonText}>
                {selectedMechanic
                  ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}`
                  : 'Any'}
              </Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Mechanic Modal */}
          <Modal
            visible={modalVisible}
            animationType="slide"
            transparent
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Choose Mechanic</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Text style={styles.modalCancel}>Cancel</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => { setSelectedMechanic(null); setModalVisible(false); }}
                >
                  <Text style={styles.modalItemText}>Any</Text>
                </TouchableOpacity>
                {mechanics.map((m) => (
                  <TouchableOpacity
                    key={m.mechanic_id}
                    style={styles.modalItem}
                    onPress={() => { setSelectedMechanic(m); setModalVisible(false); }}
                  >
                    <Text style={styles.modalItemText}>
                      {m.firstname} {m.lastname}{m.specialty ? ` (${m.specialty})` : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>

          {/* ── Calendar ── */}
          <Text style={styles.sectionLabel}>
            Schedule Date {errorMsg.date && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <View style={{ alignItems: 'center', marginVertical: 20 }}>
            <Calendar
              style={{ alignSelf: 'center', width: 320, borderRadius: 8 }}
              onDayPress={(day) => setSelectedDate(day.dateString)}
              markedDates={
                selectedDate
                  ? { [selectedDate]: { selected: true, selectedColor: '#2F398A', selectedTextColor: '#FFFFFF' } }
                  : {}
              }
              minDate={todayString}
              maxDate={currentMonthEnd}
              enableSwipeMonths={false}
              theme={{
                todayTextColor: '#2F398A',
                arrowColor: '#2F398A',
                selectedDayBackgroundColor: '#2F398A',
                selectedDayTextColor: '#FFFFFF',
              }}
            />
          </View>

          {/* ── Time Picker ── */}
          <Text style={styles.sectionLabel}>
            Schedule Time {errorMsg.time && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <View style={styles.timepickercontainer}>
            {Platform.OS === 'ios' ? (
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                onChange={onChange}
                disabled={!selectedDate}
                style={{ opacity: selectedDate ? 1 : 0.5 }}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={[styles.button, !selectedDate && { backgroundColor: '#ccc' }]}
                  onPress={() => {
                    if (!selectedDate) { alert('Please select a date first.'); return; }
                    setShow(true);
                  }}
                >
                  <Text style={styles.buttonText}>{selectedTime || 'Select Time'}</Text>
                </TouchableOpacity>
                {show && selectedDate && (
                  <DateTimePicker value={time} mode="time" display="spinner" onChange={onChange} />
                )}
              </>
            )}
          </View>

          {/* ── Payment Method ── */}
          <Text style={styles.sectionLabel}>
            Payment Method {errorMsg.payment && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <TouchableOpacity style={styles.selectButton} onPress={() => setPaymentModalVisible(true)}>
            <Text style={styles.selectButtonText}>{paymentMethod || 'Select Payment Method'}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Payment Modal */}
          <Modal
            visible={paymentModalVisible}
            animationType="slide"
            transparent
            onRequestClose={() => setPaymentModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Payment Method</Text>
                  <TouchableOpacity onPress={() => setPaymentModalVisible(false)}>
                    <Text style={styles.modalCancel}>Cancel</Text>
                  </TouchableOpacity>
                </View>
                {['G-cash', 'Cash'].map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={styles.modalItem}
                    onPress={() => {
                      setPaymentMethod(method === 'G-cash' ? 'Gcash' : method);
                      setPaymentModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalItemText}>{method}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>

      {/* Reserve Bar — shows total of all services */}
      <View style={[styles.reservecontainer, { paddingBottom: insets.bottom, height: RESERVE_BAR_HEIGHT + insets.bottom }]}>
        <Text style={styles.reservetext}>
          Total: ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
        </Text>
        <TouchableOpacity style={styles.reservebutton} onPress={handleReserve}>
          <Text style={styles.buttonText}>Reserve</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomerBooking;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  button: {
    backgroundColor: '#2F398A',
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 10,
    width: 200,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  headersection: {
    height: 250,
    position: 'relative',
  },
  serviceImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e6e6e6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#777',
  },
  // Overlay for custom package header image
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(47, 57, 138, 0.6)',
    paddingVertical: 10,
    alignItems: 'center',
  },
  imageOverlayText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  booking: {
    backgroundColor: '#FFFFFF',
    borderTopStartRadius: 20,
    marginTop: -20,
    padding: 20,
    width: '100%',
  },
  serviceTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 6,
  },
  serviceDescription: {
    fontSize: 12,
    fontWeight: '400',
    marginBottom: 12,
    color: '#888',
  },

  // Service tags with price
  serviceTagsContainer: {
    gap: 8,
    marginBottom: 12,
  },
  serviceTag: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#eef0fc',
    borderColor: '#2F398A',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  serviceTagName: {
    color: '#2F398A',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  serviceTagPrice: {
    color: '#2F398A',
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 8,
  },

  // Subtotal row
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 10,
    marginBottom: 20,
  },
  subtotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  subtotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2F398A',
  },

  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 4,
  },
  selectButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2F398A',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    marginVertical: 10,
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  arrow: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  mechanicSection: {
    marginBottom: 20,
  },
  timepickercontainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 20,
  },
  reservecontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#2F398A',
    paddingHorizontal: '20%',
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    elevation: 1,
  },
  reservetext: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: '10%',
  },
  reservebutton: {
    backgroundColor: '#F9833A',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 10,
    height: 40,
    marginTop: -12,
    borderRadius: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2F398A',
  },
  modalCancel: {
    fontSize: 16,
    color: '#F9833A',
    fontWeight: '600',
  },
  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalItemText: {
    fontSize: 16,
    color: '#2F398A',
    fontWeight: '500',
  },
});