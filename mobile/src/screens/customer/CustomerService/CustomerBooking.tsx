// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, View, ScrollView, Image, Platform, Modal, RefreshControl} from 'react-native';
import React, { useState, useEffect } from 'react';
import { RadioButton } from 'react-native-paper';
// Navigation
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import PriceIcon from '../../../../assets/icons/priceicon.svg';

// Safe area + Calendar
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { Picker } from '@react-native-picker/picker';
import { Service, ISelectServiceResponse, IMechanic } from '../../../types/serviceInterface';
import { getMechanics, getServices } from '../../../services/workingservice.Service';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import BackButton from "../../../../assets/icons/backButton.svg";


import IP_ADDRESS from "../../../api/IpAddress"; 

const BASE_URL = `${IP_ADDRESS}`;

const CustomerBooking = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBooking'>>();
  const insets = useSafeAreaInsets();
  const RESERVE_BAR_HEIGHT = 100;
  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date();
  // const [value, setValue] = React.useState('first');
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedMechanic, setSelectedMechanic] = useState<IMechanic | null>(null);
  const [errorMsg, setErrorMsg] = useState<{ mechanic?: boolean; date?: boolean; time?: boolean, payment?: boolean; }>({});
  const [time, setTime] = useState(new Date());
  const [show, setShow] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const SHIFT_START = 5;   // 6 AM
  const SHIFT_END = 23;    // 9 PM (exclusive)
  //refreshing mechnic only
  const [refreshing, setRefreshing] = useState(false);



  const { service
    // , mechanics 
  }: { service: any; 
    // mechanics: IMechanic[] 
  } = route.params;

  useEffect(() => {
    const fetchMechanics = async () => {
      setLoading(true);
      try {
        const mechanicsList = await getMechanics();
        setMechanics(mechanicsList);
        console.log(`Wala laman ${mechanicsList}`);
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
      console.log(`Wala laman ${mechanicsList}`);
    } catch (error) {
      console.log("Refresh error:", error);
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
      mechanic: false, 
      date: false, 
      time: false,
      payment: false,

    };

    if (!selectedDate) {
      errors.date = true;
    }

    if (!selectedTime) {
      errors.time = true;
    }

    if (!paymentMethod) {
      errors.payment = true;
    }

    setErrorMsg(errors);

    if (errors.date || errors.time) return;

    if (selectedMechanic === null) {
      console.log("User selected mechanic: Any");
    } else {
      console.log("User selected mechanic:", selectedMechanic);
    }

    console.log("User selected date:", selectedDate);
    console.log("User selected time:", selectedTime);

    // Navigate to next page with all data
    navigation.navigate('CustomerBookingConfirmation', {
      service,
      selectedMechanic,
      selectedDate,
      selectedTime,
      price: service.price,
      paymentMethod
    });
  };


  const onChange = (event: DateTimePickerEvent, date?: Date) => {
  if (event.type === "dismissed") {
    setShow(false);
    return;
  }

  if (date) {
    const now = new Date();

    if (selectedDate === formatDate(now) && date < now) {
      alert("You cannot select a time earlier than now.");
      return;
    }

    const hours = date.getHours();
    if (hours < SHIFT_START || hours >= SHIFT_END) {
      const startLabel = `${SHIFT_START % 12 || 12}:00 ${SHIFT_START >= 12 ? "PM" : "AM"}`;
      const endLabel = `${SHIFT_END % 12 || 12}:00 ${SHIFT_END >= 12 ? "PM" : "AM"}`;

      alert(`Bookings are only allowed between ${startLabel} and ${endLabel}.`);
      return;
    }

    setShow(Platform.OS === "ios");
    setTime(date);

    // Format time in AM/PM
    let displayHours = hours % 12 || 12;
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedTime = `${displayHours}:${minutes} ${ampm}`;

    setSelectedTime(formattedTime);

    console.log("Selected time (raw Date object):", date);
    console.log("Formatted time (AM/PM):", formattedTime);
  }
};



  return (
    <SafeAreaView style={styles.container}>
      {/* <TouchableOpacity style={styles.backbuttonbackground} onPress={() => navigation.goBack()}>
        <BackButton width={40} height={30} />
      </TouchableOpacity> */}
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: RESERVE_BAR_HEIGHT + insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      >
        <View style={styles.headersection}>
          {service?.image_url ? (
            <Image
              source={{ uri: `${BASE_URL}${service.image_url}` }}
              style={styles.serviceImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImage}>
              <Text style={styles.noImageText}>No image available</Text>
            </View>
          )}
        </View>

        <View style={styles.booking}>
          <Text style={styles.serviceTitle}>{service.name}</Text>
          {service.description && (
            <Text style={styles.serviceDescription}>{service.description}</Text>
          )}

          {/* Mechanic Dropdown */}
        <View style={styles.mechanicSection}>
          <Text style={styles.chooseMechanicText}>
            Choose Mechanic {errorMsg.mechanic && <Text style={{ color: 'red' }}>*</Text>}
          </Text>

          {/* Button to open modal */}
          <TouchableOpacity
            style={styles.mechanicbutton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.selectButtonText}>
              {selectedMechanic
                ? `${selectedMechanic.firstname} ${selectedMechanic.lastname}`
                : 'Any'}
            </Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Modal for mechanic list */}
         <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
         >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Header with Cancel */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Choose Mechanic</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
              </View>

              {/* Any option */}
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => {
                  setSelectedMechanic(null);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.modalItemText}>Any</Text>
              </TouchableOpacity>

              {/* Mechanics list */}
              {mechanics.map((m) => (
                <TouchableOpacity
                  key={m.mechanic_id}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedMechanic(m);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>
                    {m.firstname} {m.lastname}
                    {m.specialty ? ` (${m.specialty})` : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
        </View>


          {/* Calendar */}
          <Text style={styles.scheduleDateLabel}>
            Schedule Date {errorMsg.date && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <View style={{ alignItems: 'center', marginVertical: 20 }}>
            <Calendar
              style={{ alignSelf: 'center', width: 320, borderRadius: 8 }}
              onDayPress={(day) => {
                setSelectedDate(day.dateString);
                console.log("User clicked date:", day.dateString);
              }}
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
          {/* Time Picker */}
          <Text style={styles.chooseMechanicText}>
            Schedule Time {errorMsg.time && <Text style={{ color: 'red' }}>*</Text>}
          </Text>

          <View style={styles.timepickercontainer}>
            {Platform.OS === 'ios' ? (
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                onChange={onChange}
                // Disable until a date is selected
                disabled={!selectedDate}
                style={{ opacity: selectedDate ? 1 : 0.5 }}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.button,
                    !selectedDate && { backgroundColor: '#ccc' } // greyed out if no date
                  ]}
                  onPress={() => {
                    if (!selectedDate) {
                      alert("Please select a date first.");
                      return;
                    }
                    setShow(true);
                  }}
                >
                  <Text style={styles.buttonText}>
                    {selectedTime ? selectedTime : "Select Time"}
                  </Text>
                </TouchableOpacity>

                {show && selectedDate && (
                  <DateTimePicker
                    value={time}
                    mode="time"
                    display="spinner"
                    onChange={onChange}
                  />
                )}
              </>
            )}
          </View>

                <Text style={styles.chooseMechanicText}>
                  Payment Method {errorMsg.payment && <Text style={{ color: 'red', marginTop: 4 }}>*</Text>}
                </Text>
            {/* payment method */}
            <View style={styles.bookingitemcontainer}>
              <View style={styles.iconseparator}>
                {/* Button to open modal */}
              <TouchableOpacity
                style={styles.paymentButton}
                onPress={() => setPaymentModalVisible(true)}
              >
                <Text style={styles.paymentButtonText}>
                  {paymentMethod ? paymentMethod : 'Select Payment Method'}
                </Text>
                <Text style={styles.paymentArrow}>›</Text>
              </TouchableOpacity>

                {/* Modal for payment options */}
                <Modal
                  visible={paymentModalVisible}
                  animationType="slide"
                  transparent
                  onRequestClose={() => setPaymentModalVisible(false)}
                >
                  <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                      {/* Header with Cancel */}
                      <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Payment Method</Text>
                        <TouchableOpacity onPress={() => setPaymentModalVisible(false)}>
                          <Text style={styles.modalCancel}>Cancel</Text>
                        </TouchableOpacity>
                      </View>

                      {/* Gcash option */}
                      <TouchableOpacity
                        style={styles.modalItem}
                        onPress={() => {
                          setPaymentMethod('Gcash');
                          setPaymentModalVisible(false);
                        }}
                      >
                        <Text style={styles.modalItemText}>G-cash</Text>
                      </TouchableOpacity>

                      {/* Cash option */}
                      <TouchableOpacity
                        style={styles.modalItem}
                        onPress={() => {
                          setPaymentMethod('Cash');
                          setPaymentModalVisible(false);
                        }}
                      >
                        <Text style={styles.modalItemText}>Cash</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              </View>
            </View>


        </View>
        
            
      </ScrollView>

      {/* Reserve Bar */}
      <View
        style={[
          styles.reservecontainer,
          { paddingBottom: insets.bottom, height: RESERVE_BAR_HEIGHT + insets.bottom },
        ]}
      >
        <Text style={styles.reservetext}>Total Price: ₱{service.price}</Text>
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
    backgroundColor: '#FFFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    // paddingVertical: 20, eto isa pa to dahilan bat may padding ka
    // paddingHorizontal: 16 eto dahilan bat ka nagkakaroon ng padding sa left and right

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
    marginBottom: 0,
    position: 'relative',
  },
  stickyheadersection: {
    position: 'absolute',
    top: 40,
  },
  backbuttonbackground: {
    backgroundColor: '#ffffff',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: 40,
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 1,
    elevation: 1,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  booking: {
    backgroundColor: '#FFFFFF',
    borderTopStartRadius: 20,
    marginTop: -20,
    padding: 20,
    width: '100%',
    height: '100%',
  },
  serviceTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 5,
  },
  serviceinclusion: {
    fontSize: 12,
    fontWeight: '400',
    marginBottom: 15,
    color: '#818181',
  },
  serviceDescription: {
    fontSize: 12,
    fontWeight: '400',
    marginBottom: 15,
  },
  chooseMechanicText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  mechanicbutton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2F398A',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    marginVertical: 10,
  },
  mechanicSection: {
    marginBottom: 28,
  },
  scheduleDateLabel: {
    marginTop: 0,
    fontSize: 16,
    fontWeight: '600',
  },
  reservecontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,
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
    alignContent: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 10,
    height: 40,
    marginTop: -12,
    borderRadius: 100,
  },
  calendarArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DFE2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarArrowText: {
    color: '#2F398A',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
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
  serviceImage: {
    width: '100%',
    height: '100%',
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginTop: 10,
    paddingHorizontal: 5,
  },
  timepickercontainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 20,
  },
  indentline: {
    borderWidth: 1,
    borderColor: '#DFE2FF',
    marginVertical: 15
  },
  bookingitemcontainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconseparator: {
    marginLeft: 0,
  },
  itemtext1: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
    color: '#2F398A',
  },
  itemtext2: {
    fontSize: 12,
    fontWeight: '600'
  },
  itemtext3: {
    fontSize: 12,
    fontWeight: '600', 
    color: '#2F398A',
  },
  radiocontianer:{
    flexDirection: 'row',
    alignItems: 'center',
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
paymentButton: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: '#2F398A',   // same deep blue as mechanic button
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderRadius: 8,
  width: '100%',                // full width of container
  marginTop: 10,
},
paymentButtonText: {
  color: '#fff',
  fontSize: 16,
  fontWeight: '600',
},
paymentArrow: {
  color: '#fff',
  fontSize: 20,
  fontWeight: '600',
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
  color: '#F9833A', // orange accent for cancel
  fontWeight: '600',
},
});