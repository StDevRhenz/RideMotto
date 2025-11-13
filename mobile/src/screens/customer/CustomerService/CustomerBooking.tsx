// Dito na ung page na mag bobook si Customer #2
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';

// Images removed while connecting to Supabase
// import Backbutton from '../../../../assets/images/Back.png';
// import header from '../../../../assets/images/headerbooking.png';

// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';

const CustomerBooking = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  
  const serviceinfo = [
    {
      id: "1",
      ServiceTitle: "Scooter Promo",
      inclusions: "PMS package includes: 115cc to 150cc",
      description: "Fuel Injector Cleaning, Throttle Body Cleaning, Change Oil Service Only, Fuel Filter Replacement, ECU Diagnose, Fault Code Removal, TPS/ISC Calibration, Air Box Cleaning, Engine Wash, CVT Cleaning, Change Gear Oil Service Only, Spark Plug Replacement",
      price: "800"
    },
  ];

  const today = new Date().toISOString().split('T')[0];
  
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const insets = useSafeAreaInsets();
  const RESERVE_BAR_HEIGHT = 100;

  //onPress={() => navigation.navigate('PaymentTabnavigator')}
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backbuttonbackground}
        // onPress={() => navigation.navigate('CustomerService')}
        onPress={() => navigation.goBack()}
      >
        {/* Back image removed while using Supabase:
            <Image source={Backbutton} style={styles.backIcon} />
        */}
      </TouchableOpacity>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: RESERVE_BAR_HEIGHT + insets.bottom + 16 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header image removed while using Supabase:
            <ImageBackground style={styles.headersection} source={header}>
            </ImageBackground>
        */}
        <View style={styles.headersection} />

        <View style={styles.booking}>
          {serviceinfo.map((service) => (
            <View key={service.id}>
              <Text style={styles.serviceTitle}>{service.ServiceTitle}</Text>
              <Text style={styles.serviceinclusion}>{service.inclusions}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
            </View>
          ))}

          <View style={styles.mechanicSection}>
            <Text style={styles.chooseMechanicText}>Choose Mechanic</Text>
            <TouchableOpacity style={styles.mechanicbutton}>
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Kean Santos</Text>
              {/* Arrow image removed while using Supabase:
                  <Image
                    source={require('../../../../assets/images/Back.png')}
                    style={{
                      width: 20,
                      height: 20,
                      transform: [{ rotate: '180deg' }],
                    }}
                  />
              */}
            </TouchableOpacity>
          </View>

          <Text style={styles.scheduleDateLabel}>Schedule Date</Text>
          {/* Centered Calendar */}
          <View style={{ alignItems: 'center', marginTop: 10 }}>
            <Calendar
              style={{ alignSelf: 'center', width: 320, borderRadius: 8 }}
              renderArrow={(direction) => (
                <View style={styles.calendarArrow}>
                  <Text style={styles.calendarArrowText}>
                    {direction === 'left' ? '<' : '>'}
                  </Text>
                </View>
              )}
              onDayPress={(day) => setSelectedDate(day.dateString)}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: '#2F398A',
                  selectedTextColor: '#FFFFFF',
                },
              }}
              enableSwipeMonths
              minDate={today}
              theme={{
                todayTextColor: '#2F398A',
                arrowColor: '#2F398A',
                selectedDayBackgroundColor: '#2F398A',
                selectedDayTextColor: '#FFFFFF',
              }}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.reservecontainer,
          { paddingBottom: insets.bottom, height: RESERVE_BAR_HEIGHT + insets.bottom },
        ]}
      >
        <Text style={styles.reservetext}>
          Total Price: ₱{serviceinfo[0].price}
        </Text>
        <TouchableOpacity
          style={styles.reservebutton}
          onPress={() => navigation.navigate('PaymentTabnavigator')}
        >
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
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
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
});