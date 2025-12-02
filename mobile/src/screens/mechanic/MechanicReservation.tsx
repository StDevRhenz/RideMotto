import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Image,
  RefreshControl,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllAppointments } from '../../services/workingservice.Service';
import { Appointment } from '../../types/serviceInterface';
import { useAuthStore } from '../../store/useAuthStore';
const MechanicReservation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const user = useAuthStore(state => state.user);
  const [refreshing, setRefreshing] = useState(false);

  const formatTimeToAMPM = (time24: string) => {
    const [hourStr, minuteStr] = time24.split(':');
    let hour = parseInt(hourStr, 10);
    const minute = minuteStr;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  };

  const formatDate = (raw: string) => {
    return new Date(raw).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };


  const onRefresh = async () => {
    setRefreshing(true);

      try {
        const response = await getAllAppointments();
        // console.log('Current mechanic ID:', Number(user?.user_id));

        if (response.appointment) {
          // Filter only appointments assigned to this mechanic
          const filtered = response.appointment.filter(
            (appt) => appt.mechanic_id === Number(user?.user_id)
          );

          console.log('Filtered appointments:', filtered); // ✅ Debug check
          setAppointments(filtered);
        } else {
          setAppointments([]);
          setError(response.error || 'No appointments found');
        }

    } catch (error) {
      console.log("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch appointments on mount
  useEffect(() => {
  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const response = await getAllAppointments();
      // console.log('Current mechanic ID:', Number(user?.user_id));

      if (response.appointment) {
        // Filter only appointments assigned to this mechanic
        const filtered = response.appointment.filter(
          (appt) => appt.mechanic_id === Number(user?.user_id)
        );

        console.log('Filtered appointments:', filtered); // ✅ Debug check
        setAppointments(filtered);
      } else {
        setAppointments([]);
        setError(response.error || 'No appointments found');
      }
    } catch (err: any) {
      console.log('Fetch error:', err);
      setError(err.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  if (user?.user_id) {
    fetchAppointments();
  }
}, [user?.user_id]);

  // Filtering + sorting logic
  const getFilteredAppointments = () => {
    const today = new Date();

    const filtered = appointments.filter((item) => {
      const apptDate = new Date(item.schedule_date);

      //  Only keep confirmed or ongoing appointments
      if (item.status !== 'Confirmed' && item.status !== 'Ongoing') return false;

      if (filterStatus === 'Today') {
        return apptDate.toDateString() === today.toDateString();
      }
      if (filterStatus === 'Week') {
        const weekAhead = new Date();
        weekAhead.setDate(today.getDate() + 7);
        return apptDate >= today && apptDate <= weekAhead;
      }
      if (filterStatus === 'Month') {
        return (
          apptDate.getMonth() === today.getMonth() &&
          apptDate.getFullYear() === today.getFullYear()
        );
      }
      return true; // "All"
    });

    //  Sort by soonest date/time first
    return filtered.sort(
      (a, b) => new Date(a.schedule_date).getTime() - new Date(b.schedule_date).getTime()
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
      >
        <Text style={styles.header}>Pending Jobs</Text>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterScrollContent}
          >
            {['All', 'Today', 'Week', 'Month'].map((status) => (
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
        {error !== '' && <Text style={styles.errorText}>{error}</Text>}

        {/* Appointment Cards */}
        {getFilteredAppointments().map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => {
              setSelectedAppointment(item);
              setModalVisible(true);
            }}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>{item.service_name}</Text>
                <Text style={styles.cardDate}>
                  {formatDate(item.schedule_date)} {formatTimeToAMPM(item.schedule_time)}
                </Text>
              </View>
              <Text
                style={[
                  styles.cardStatus,
                  item.status === 'Ongoing' && { backgroundColor: 'orange', color: 'white' },
                  item.status === 'Confirmed' && { backgroundColor: '#9b7cf3', color: 'white' },
                  { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }
                ]}
              >
                {item.status}
              </Text>
            </View>
            {/* <TouchableOpacity style={styles.scheduledButton}>
              <Text style={styles.cancelButtonText}>Show Details →</Text>
            </TouchableOpacity> */}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ================== APPOINTMENT DETAILS MODAL ================== */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>Appointment Details</Text>

            <ScrollView
              contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 15 }}
              showsVerticalScrollIndicator={true}
            >
              {selectedAppointment && (
                <>
                  <Text style={styles.modalLabel}>Customer:</Text>
                  <Text style={styles.modalValue}>
                    {selectedAppointment.customer_firstname} {selectedAppointment.customer_lastname}
                  </Text>

                  <Text style={styles.modalLabel}>Service:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.service_name}</Text>

                  <Text style={styles.modalLabel}>Schedule:</Text>
                  <Text style={styles.modalValue}>
                    {formatDate(selectedAppointment.schedule_date)}{'   '}
                    {formatTimeToAMPM(selectedAppointment.schedule_time)}
                  </Text>

                  <Text style={styles.modalLabel}>Status:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.status}</Text>
                </>
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default MechanicReservation;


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
  // ================== APPOINTMENT DETAILS MODAL ==================

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 20,
    color: "#2F398A",
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
  },
  modalValue: {
    fontSize: 16,
    marginBottom: 5,
  },
  modalCloseButton: {
    marginTop: 20,
    backgroundColor: '#fb923c',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCloseText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});
