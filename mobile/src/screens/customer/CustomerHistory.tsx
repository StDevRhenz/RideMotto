import { StyleSheet, Text, View, TouchableOpacity, Alert, Image, ScrollView, ActivityIndicator, Modal, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { IGetAppointmentUserResponse, Service } from '../../types/serviceInterface';
import { getRescueHistoryService } from '../../services/trackingService';
import { RescueHistoryRecord } from '../../types/tracking.interface';
import { getAppointmentDetails } from '../../services/workingservice.Service';
import { useAuthStore } from '../../store/useAuthStore';
import IP_ADDRESS from "../../api/IpAddress"; 

const BASE_URL = `${IP_ADDRESS}`;

const CustomerHistory = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const user = useAuthStore(state => state.user);

  const [appointments, setAppointments] = useState<IGetAppointmentUserResponse[]>([]);
  const [rescueHistory, setRescueHistory] = useState<RescueHistoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingRescue, setLoadingRescue] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<IGetAppointmentUserResponse | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);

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

  const cancelBooking = (appointment: IGetAppointmentUserResponse) => {
    navigation.navigate('CustomerCheckingStatus', { appointment });
  };

  const openModal = (appointment: IGetAppointmentUserResponse) => {
    setSelectedAppointment(appointment);
    setModalVisible(true);
  };

  const onRefresh = async () => {
    if (!user?.user_id) return;

    setLoading(true);
    setError("");

    try {
      const [apptRes, rescueRes] = await Promise.all([
        getAppointmentDetails(Number(user.user_id)),
        getRescueHistoryService(Number(user.user_id))
      ]);

      if (apptRes.error) {
        setError(apptRes.error);
        setAppointments([]);
      } else {
        setAppointments(apptRes.data || []);
      }

      if (rescueRes.success) {
        setRescueHistory(rescueRes.data || []);
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }

  const fetchHistory = async () => {
    if (!user?.user_id) return;

    setLoading(true);
    setError("");

    try {
      const appointmentsRes = await getAppointmentDetails(Number(user.user_id));
      if (appointmentsRes.error) {
        setError(appointmentsRes.error);
        setAppointments([]);
      } else {
        setAppointments(appointmentsRes.data || []);
      }
    } catch (err: any) {
      setError("Something went wrong.");
      setAppointments([]);
    }

    // Fetch rescue history separately (do not block appointments)
    setLoadingRescue(true);
    try {
      const rescueRes = await getRescueHistoryService(Number(user.user_id));
      if (rescueRes.success) {
        setRescueHistory(rescueRes.data || []);
      }
    } catch (e) {
      // silent fail
    } finally {
      setLoadingRescue(false);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredAppointments = appointments.filter(item => (filterStatus === 'All' ? true : item.status === filterStatus)).sort((a, b) => {
      if (filterStatus === 'All') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return 0;
    });


  const handleService = (service: Service) => {
    Alert.alert(
      "Confirmation",
      "Do you want to book this service again?",
      [
        {
          text: "No",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => {
            navigation.dispatch(CommonActions.navigate({name: 'Home',
              params: {
                  screen: 'CustomerBooking',
                  params: { service },
                },
              })
            );
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleViewSched = (appointment: IGetAppointmentUserResponse) => {
    setSelectedAppointment(appointment);
    setModalVisible(true);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}
      showsHorizontalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
      >
        <Text style={styles.header}>History Activities</Text>
        <Text style={styles.subHeader}>Service Appointments</Text>
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterScrollContent}
          >
            {["All", "Pending", "Confirmed", "Completed", "Cancelled", "Requesting Cancellation", "Missed", ...(rescueHistory.length > 0 ? ["Rescue Transaction"] : [])].map((status) => (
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

        {!loading && appointments.length === 0 && error === "" && filterStatus !== 'Rescue Transaction' && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No History</Text>
          </View>
        )}

        {filterStatus !== 'Rescue Transaction' && filteredAppointments.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => openModal(item)}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>{item.service_name}</Text>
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
                  item.status === 'Pending' && { backgroundColor: 'orange', color: 'white' },
                  item.status === 'Confirmed' && { backgroundColor: '#9b7cf3', color: 'white' },
                  item.status === 'Ongoing' && { backgroundColor: '#9b7cf3', color: 'white' },
                  item.status === 'Completed' && { backgroundColor: 'green', color: 'white' },
                  item.status === 'Missed' && { backgroundColor: 'red', color: 'white' },
                  item.status === 'Cancelled' && { backgroundColor: 'lightgray', color: 'gray' },
                  item.status === 'Requesting Cancellation' && { color: 'gray', backgroundColor: '#eee', paddingHorizontal: 6, borderRadius: 4 },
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
                onPress={() => cancelBooking(item)}
              >
                <Text style={styles.cancelButtonText}>Request Cancel →</Text>
              </TouchableOpacity>
            )}

            {item.status === 'Confirmed' && (
              <TouchableOpacity
                style={styles.scheduledButton}
                onPress={() => handleViewSched(item)}
              >
                <Text style={styles.scheduledText}>View Schedule →</Text>
              </TouchableOpacity>
            )}

            {item.status === 'Completed' && (
              <TouchableOpacity
                style={styles.rebookButton}
                onPress={() => handleService({
                  service_id: item.service_id,
                  name: item.service_name,
                  description: item.service_description,
                  price: item.service_price,
                  image_url: item.service_image_url,
                  created_at: item.created_at,
                })}
              >
                <Text style={styles.rebookText}>Rebook →</Text>
              </TouchableOpacity>
            )}

            {item.status === 'Missed' && (
              <TouchableOpacity
                style={styles.failedButton}
                onPress={() => handleService({
                  service_id: item.service_id,
                  name: item.service_name,
                  description: item.service_description,
                  price: item.service_price,
                  image_url: item.service_image_url,
                  created_at: item.created_at,
                })}
              >
                <Text style={styles.failedText}>Rebook →</Text>
              </TouchableOpacity>
            )}

            {item.status === 'Cancelled' && (
              <TouchableOpacity
                style={styles.rebookButton}
                onPress={() => handleService({
                  service_id: item.service_id,
                  name: item.service_name,
                  description: item.service_description,
                  price: item.service_price,
                  image_url: item.service_image_url,
                  created_at: item.created_at,
                })}
              >
                <Text style={styles.rebookText}>Rebook →</Text>
              </TouchableOpacity>
            )}

          </TouchableOpacity>
        ))}

        {/* Rescue / Live Tracking Transactions */}
        {filterStatus === 'Rescue Transaction' && (
          <>
            <Text style={[styles.header, { marginTop: 10 }]}>Rescue Transactions</Text>
            {/* <Text style={styles.subHeader}>Completed Live Tracking Sessions</Text> */}

            {loadingRescue && <ActivityIndicator size="small" style={{ marginVertical: 10 }} />}

            {!loadingRescue && rescueHistory.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No rescue transactions</Text>
              </View>
            )}

            {rescueHistory.map((rescue) => (
              <View key={rescue.tracking_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View>
                    {/* <Text style={styles.cardTitle}>Rescue #{rescue.tracking_id}</Text> */}
                    <Text style={styles.cardDate}>{formatDate(rescue.updated_at)}</Text>
                  </View>
                  <Text style={[styles.cardStatus, { backgroundColor: '#2563eb', color: 'white', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }]}>Completed</Text>
                </View>

                <Text style={{ fontSize: 12, marginTop: 4 }}>
                  Mechanic: {rescue.mechanic_firstname && rescue.mechanic_lastname ? `${rescue.mechanic_firstname} ${rescue.mechanic_lastname}` : 'N/A'}
                </Text>
                {rescue.mechanic_specialty && (
                  <Text style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>Specialty: {rescue.mechanic_specialty}</Text>
                )}
                <Text style={{ fontSize: 12, marginTop: 6 }}>Problem: {rescue.problem_description || 'No description'}</Text>
                <Text style={{ fontSize: 12, marginTop: 6 }}>Rescue Fee: ₱ {rescue.rescue_fee ?? 0}</Text>
                <Text style={{ fontSize: 11, marginTop: 4, color: rescue.payment_status === 'paid' ? 'green' : '#ef4444' }}>
                  Payment Status: {rescue.payment_status || 'unpaid'}
                </Text>
              </View>
            ))}
          </>
        )}

        <Text style={styles.footer}></Text>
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
                  <Text style={styles.modalLabel}>Service:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.service_name}</Text>

                  <Text style={styles.modalLabel}>Mechanic:</Text>
                  <Text style={styles.modalValue}>
                    {selectedAppointment.mechanic_firstname && selectedAppointment.mechanic_lastname
                      ? `${selectedAppointment.mechanic_firstname} ${selectedAppointment.mechanic_lastname}`
                      : "Any mechanic"}
                  </Text>

                  <Text style={styles.modalLabel}>Schedule:</Text>
                  <Text style={styles.modalValue}>
                    {formatDate(selectedAppointment.schedule_date)} {formatTimeToAMPM(selectedAppointment.schedule_time)}
                  </Text>

                  <Text style={styles.modalLabel}>Price:</Text>
                  <Text style={styles.modalValue}>₱ {selectedAppointment.service_price}</Text>

                  <Text style={styles.modalLabel}>Status:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.status}</Text>

                  <Text style={styles.modalLabel}>Payment Method:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.payment_method || "N/A"}</Text>

                  <Text style={styles.modalLabel}>Payment Status:</Text>
                  <Text style={styles.modalValue}>{selectedAppointment.payment_status || "Unpaid"}</Text>

                  {selectedAppointment.proof_image_url && (
                    <>
                      <Text style={styles.modalLabel}>Proof of Payment:</Text>
                      <Image
                        source={{ uri: `${BASE_URL}${selectedAppointment.proof_image_url}` }}
                        style={{ width: 200, height: 200, marginVertical: 5 }}
                        resizeMode="contain"
                      />
                    </>
                  )}

                  <Text style={styles.modalLabel}>Created At:</Text>
                  <Text style={styles.modalValue}>{formatDate(selectedAppointment.created_at)}</Text>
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

export default CustomerHistory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 16,
  },
  subHeader: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 8,
    marginTop: -8,
  },
  footer: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 5,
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

});


{/* 
Pending – Waiting for staff/office to accept or approve a request.

Confirmed – The appointment is approved and scheduled.

Completed – The service was done successfully.

Missed – The customer missed the appointment.

Cancelled – The appointment was cancelled (by customer or staff).

Requesting Cancellation
*/}