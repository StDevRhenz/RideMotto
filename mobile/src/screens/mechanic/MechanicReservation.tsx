import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native'
import React from 'react'
import { useState, useEffect } from 'react';
//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllAppointments } from '../../services/workingservice.Service';
import { IGetAllAppointmentsRequest } from '../../types/serviceInterface';

const MechanicReservation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
    
  const formatTimeToAMPM = (time24: string) => {
    const [hourStr, minuteStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const minute = minuteStr;
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  };

  const formatDate = (raw: string) => {
    return new Date(raw).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };
  const filteredAppointments = {
    "All": [{appointment_id: "1", customer_id: "2", mechanic_id: "1", service_id: "1", schedule_date: "2025-11-25", schedule_time: "14:37:00", status: "Pending"}],
    "Ongoing": [{appointment_id: "1", customer_id: "2", mechanic_id: "1", service_id: "1", schedule_date: "2025-11-25", schedule_time: "14:37:00", status: "Confirmed"}],
    "Week": [{appointment_id: "1", customer_id: "2", mechanic_id: "1", service_id: "1", schedule_date: "2025-11-25", schedule_time: "14:37:00", status: "Pending"}],
    "Month": [{appointment_id: "1", customer_id: "2", mechanic_id: "1", service_id: "1", schedule_date: "2025-11-25", schedule_time: "14:37:00", status: "Pending"}],
  }
  const debug = async () => {

    try {

      const Appointments = await getAllAppointments();
      
      console.log(Appointments);

    } catch (error) {
      console.log("Debug Error:", error); 
    }

    console.log("Debug Button Pressed");
  }


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.header}>Pending Jobs</Text>
        <View style={styles.filterContainer}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterScroll}
                    contentContainerStyle={styles.filterScrollContent}
                  >
                    {["All", "Ongoing", "Today", "Week", "Month",].map((status) => (
                      <TouchableOpacity
                        key={status}
                        activeOpacity={0.8}
                        style={[
                          styles.filterButton,
                          filterStatus === status && styles.filterButtonActive
                        ]}
                        onPress={() => setFilterStatus(status)}
                      >
                        <Text
                          style={[
                            styles.filterText,
                            filterStatus === status && styles.filterTextActive
                          ]}
                        >
                          {status}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
          {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}
          
          {error !== "" && <Text style={styles.errorText}>{error}</Text>}
          
          {Object.values(filteredAppointments).flat().map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.card}
                      //onPress={() => openModal(item)}
                    >
                      <View style={styles.cardHeader}>
                        <View>
                          <Text style={styles.cardTitle}>{item.appointment_id}</Text>
                          {/* <Text>
                            Mechanic Name:{" "}
                            {item.mechanic_firstname && item.mechanic_lastname
                              ? `${item.mechanic_firstname} ${item.mechanic_lastname}`
                              : "Any mechanic"}
                          </Text> */}
                          <Text style={styles.cardDate}>{formatDate(item.schedule_date)}</Text>
                        </View>
                        {/* <Text style={styles.cardAmount}>{item.amount}</Text> */}
                        <Text
                          style={[
                            styles.cardStatus,
                            item.status === 'Confirmed' && { backgroundColor: 'orange', color: 'white' },
                            item.status === 'Pending' && { backgroundColor: '#9b7cf3', color: 'white' },
                            item.status === 'Month' && { color: 'gray', backgroundColor: '#eee', paddingHorizontal: 6, borderRadius: 4 },
                            { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' }
                          ]}
                        >
                          {item.status}
                        </Text>
                      </View>
          
                      {item.status === 'Pending' && (
                        // <TouchableOpacity
                        //   style={styles.cancelButton}
                        //   // onPress={() => handleCancelRequest(item.appointment_id)}
                        // >
                        //   <Text style={styles.cancelButtonText}>Request Cancel</Text>
                        // </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.scheduledButton}
                          // onPress={() => cancelBooking(item)}
                        >
                          <Text style={styles.cancelButtonText}>Request Cancel →</Text>
                        </TouchableOpacity>
                      )}
          
          
                    </TouchableOpacity>
                  ))}


                  <TouchableOpacity style={styles.scheduledButton}
                  onPress={debug}
                  >
                    <Text>tite</Text>
                  </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

export default MechanicReservation

const styles = StyleSheet.create({
  container: {
    flex: 1,
    
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 4,
    // marginBottom: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  filterButtonActive: {
    backgroundColor: '#312e81',
    borderColor: '#312e81',
  },
  filterText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  filterScroll: {
    marginBottom: 8,
  },
  filterScrollContent: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '400',
    color: '#111827',
  },
  cardDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
  },
  cardAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f97316',
  },
  rebookButton: {
    marginTop: 8,
    width: '40%'
  },
  rebookText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4',
  },
  statusRed: {
    color: '#ef4444',
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    opacity: 0.6,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    color: 'red',
    fontWeight: '500',
  },
  cancelButton: {
    marginTop: 10,
    backgroundColor: '#FF4D4D',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  cancelButtonText: {
    color: '#FF4D4D',
    fontWeight: '500',
    fontSize: 12,
  },
  cardStatus: {
    fontWeight: '500',
    fontSize: 10,
  },
  failedButton: {
    marginTop: 8,
    width: '40%'
  },
  failedText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4',
  },
  confirmedButton: {
    marginTop: 8,
  },
  confirmedText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4',
  },
  scheduledButton: {
    // backgroundColor: '#9b7cf3',
    marginTop: 8,
    width: '40%'
  },
  scheduledText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9b7cf3',
  },
});
