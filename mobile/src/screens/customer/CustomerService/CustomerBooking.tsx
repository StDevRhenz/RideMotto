// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, View, ScrollView, Image, Platform } from 'react-native';
import React, { useState, useEffect } from 'react';

// Navigation
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Safe area + Calendar
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { Picker } from '@react-native-picker/picker';
import { Service, ISelectServiceResponse, IMechanic } from '../../../types/serviceInterface';
import { getMechanics, getServices } from '../../../services/workingservice.Service';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';


import IP_ADDRESS from "../../../api/IpAddress"; 

const BASE_URL = `${IP_ADDRESS}`;

const CustomerBooking = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBooking'>>();
  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [loading, setLoading] = useState(true);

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
      } catch (error: any) {
        console.error('Error fetching mechanics:', error.message || error);
        setMechanics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMechanics();
  }, []);


  const today = new Date();
  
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
  


  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedMechanic, setSelectedMechanic] = useState<IMechanic | null>(null);
  const [errorMsg, setErrorMsg] = useState<{ mechanic?: boolean; date?: boolean }>({});

  const insets = useSafeAreaInsets();
  const RESERVE_BAR_HEIGHT = 100;

  const handleReserve = () => {
    const errors = { mechanic: false, date: false };

    if (!selectedDate) {
      errors.date = true;
    } else {
      errors.date = false;
    }

    setErrorMsg(errors);

    if (!errors.date) {
      if (selectedMechanic === null) {
        console.log("User selected mechanic: Any");
      } else {
        console.log("User selected mechanic:", selectedMechanic);
      }

      console.log("User selected date:", selectedDate);
      // console.log(`${selectedMechanic?.user_id}`);

      navigation.navigate('CustomerBookingConfirmation', {
        service,
        selectedMechanic,
        selectedDate,
        price: service.price,
      });
    }
  };
    const [time, setTime] = useState(new Date());
    const [show, setShow] = useState(false);
     const onChange = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === "dismissed") {
      // user cancelled → just close
      setShow(false);
      return;
    }

    if (date) {
      setShow(Platform.OS === 'ios'); // keep open inline on iOS
      setTime(date);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backbuttonbackground} onPress={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: RESERVE_BAR_HEIGHT + insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Service Image */}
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
            <View style={styles.dropdownContainer}>
              <Picker
                selectedValue={selectedMechanic}
                onValueChange={(value) => setSelectedMechanic(value as IMechanic | null)}
              >
                <Picker.Item label="Any" value={null} />
                {mechanics.map((m) => (
                  <Picker.Item
                    key={m.mechanic_id}
                    label={`${m.firstname} ${m.lastname}${m.specialty ? ` (${m.specialty})` : ''}`}
                    value={m}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Calendar */}
          <Text style={styles.scheduleDateLabel}>
            Schedule Date {errorMsg.date && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <View style={{ alignItems: 'center', marginTop: 10 }}>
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
        </View>
        <View style={styles.timepickercontainer}>
          <Text style={styles.chooseMechanicText}>Schedule Time</Text>
          {/* <TouchableOpacity style={styles.button} onPress={() => setShow(true)}>
            <Text style={styles.buttonText}>Selected: {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </TouchableOpacity> */}
              {Platform.OS === 'ios' ? (
            <DateTimePicker
              value={time}
              mode="time"
              display="spinner" // iOS 14+ only
              onChange={onChange}
            />
          ) : (
            <>
               <TouchableOpacity style={styles.button} onPress={() => setShow(true)}>
                <Text style={styles.buttonText}>Selected: {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
              </TouchableOpacity>
              {show && (
                <DateTimePicker
                  value={time}
                  mode="time"
                  display="default"
                  onChange={onChange}
                />
              )}
            </>
          )}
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
    flex: 1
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
    fontSize: 16,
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
    backgroundColor: '#2F398A',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: 40,
    position: "absolute",
    top: 20,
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
    marginTop: -40,
    padding: 20,
    width: '100%',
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
  },
  mechanicSection: {
    marginBottom: 28,
  },
  scheduleDateLabel: {
    marginTop: 0,
    fontSize: 14,
    fontWeight: '600',
  },
  reservecontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,
    width: '100%',
    backgroundColor: '#2F398A',
    paddingHorizontal: 20,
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
    fontSize: 15,
    fontWeight: '600',
    marginRight: 80,
  },
  reservebutton: {
    backgroundColor: '#F9833A',
    paddingVertical: 10,
    paddingHorizontal: 30,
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
    marginVertical: 30,
  },
});