import { StyleSheet, Text, View, TouchableOpacity, Alert, Image, ScrollView, ActivityIndicator, Modal, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IGetAppointmentUserResponse, Service } from '../../types/serviceInterface';
import { getRescueHistoryService } from '../../services/trackingService';
import { RescueHistoryRecord } from '../../types/tracking.interface';
import { getAppointmentDetails } from '../../services/workingservice.Service';
import { useAuthStore } from '../../store/useAuthStore';
import IP_ADDRESS from "../../api/IpAddress";
import { AppointmentService } from '../../types/serviceInterface';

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


  const [selectedRescue, setSelectedRescue] = useState<RescueHistoryRecord | null>(null);
  const [rescueModalVisible, setRescueModalVisible] = useState<boolean>(false);

  const formatTimeToAMPM = (time24: string) => {
    const [hourStr, minuteStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minuteStr} ${ampm}`;
  };

  const formatDate = (raw: string) => {
    return new Date(raw).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  };

  const getServices = (item: IGetAppointmentUserResponse): AppointmentService[] => {
    if (Array.isArray(item.services) && item.services.length > 0) {
      return item.services as AppointmentService[];
    }
    return [{
      service_id: 0,
      name: item.service_name,
      description: item.service_description,
      price: item.service_price ?? 0,
      image_url: item.service_image_url,
    }];
  };

  const getTotalPrice = (item: IGetAppointmentUserResponse): number => {
    const svcs = getServices(item);
    return svcs.reduce((sum, s) => sum + (s.price ?? 0), 0);
  };

  const formatPrice = (val: number) =>
    val.toLocaleString('en-PH', { minimumFractionDigits: 2 });

  const cancelBooking = (appointment: IGetAppointmentUserResponse) => {
    const svcs = getServices(appointment);
    navigation.navigate('CustomerCheckingStatus', { appointment, services: svcs });
  };

  const openModal = (appointment: IGetAppointmentUserResponse) => {
    setSelectedAppointment(appointment);
    setModalVisible(true);
  };


  const openRescueModal = (rescue: RescueHistoryRecord) => {
    setSelectedRescue(rescue);
    setRescueModalVisible(true);
  };

  const onRefresh = async () => {
    if (!user?.user_id) return;
    setRefreshing(true);
    setError("");
    try {
      const [apptRes, rescueRes] = await Promise.all([
        getAppointmentDetails(Number(user.user_id)),
        getRescueHistoryService(Number(user.user_id)),
      ]);
      setAppointments(apptRes.error ? [] : (apptRes.data || []));
      if (apptRes.error) setError(apptRes.error);
      if (rescueRes.success) setRescueHistory(rescueRes.data || []);
    } catch {
      // silent
    } finally {
      setRefreshing(false);
    }
  };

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
    } catch {
      setError("Something went wrong.");
      setAppointments([]);
    }

    setLoadingRescue(true);
    try {
      const rescueRes = await getRescueHistoryService(Number(user.user_id));
      if (rescueRes.success) setRescueHistory(rescueRes.data || []);
    } catch {
      // silent
    } finally {
      setLoadingRescue(false);
    }
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, []);

  const filteredAppointments = appointments
    .filter(item => filterStatus === 'All' ? true : filterStatus === 'Rescue Transaction' ? false : item.status === filterStatus)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const handleRebook = (item: IGetAppointmentUserResponse) => {
    Alert.alert(
      "Confirmation",
      "Do you want to book this service again?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes",
          onPress: () => {
            const svcs = getServices(item);
            const rebookServices: Service[] = svcs.map(s => ({
              service_id: s.service_id,
              name: s.name,
              price: s.price,
              description: s.description,
              image_url: s.image_url,
            }));
            navigation.navigate('CustomerBooking', { services: rebookServices });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const isRescueTab = filterStatus === 'Rescue Transaction';
  const showRescue = isRescueTab || filterStatus === 'All';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsHorizontalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.header}>History Activities</Text>
        <Text style={styles.subHeader}>Service Appointments</Text>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterScrollContent}
          >
            {[
              "All", "Pending", "Confirmed", "Completed",
              "Cancelled", "Requesting Cancellation", "Missed", "Rescue Transaction",
            ].map((status) => (
              <TouchableOpacity
                key={status}
                activeOpacity={0.8}
                style={[styles.filterButton, filterStatus === status && styles.filterButtonActive]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[styles.filterText, filterStatus === status && styles.filterTextActive]}>
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}
        {error !== "" && <Text style={styles.errorText}>{error}</Text>}

        {!loading && appointments.length === 0 && rescueHistory.length === 0 && error === "" && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No History</Text>
          </View>
        )}

        {/* Appointment Cards */}
        {!isRescueTab && filteredAppointments.map((item, index) => {
          const svcs = getServices(item);
          const isMultiple = svcs.length > 1;
          const totalPrice = getTotalPrice(item);
          const cardTitle = isMultiple ? `Custom Package` : svcs[0]?.name ?? item.service_name;

          return (
            <TouchableOpacity key={index} style={styles.card} onPress={() => openModal(item)}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.cardTitle}>
                    {cardTitle}
                    {isMultiple && <Text style={styles.cardMultiTag}> ({svcs.length} services)</Text>}
                  </Text>
                  {isMultiple && (
                    <Text style={styles.cardServiceList} numberOfLines={2}>
                      {svcs.map(s => s.name).join(' • ')}
                    </Text>
                  )}
                  <Text style={styles.cardDate}>{formatDate(item.schedule_date)}</Text>
                  <Text style={styles.cardPrice}>₱{formatPrice(totalPrice)}</Text>
                </View>
                <Text style={[
                  styles.cardStatus,
                  item.status === 'Pending' && { backgroundColor: 'orange', color: 'white' },
                  item.status === 'Confirmed' && { backgroundColor: '#9b7cf3', color: 'white' },
                  item.status === 'Ongoing' && { backgroundColor: '#9b7cf3', color: 'white' },
                  item.status === 'Completed' && { backgroundColor: 'green', color: 'white' },
                  item.status === 'Missed' && { backgroundColor: 'red', color: 'white' },
                  item.status === 'Cancelled' && { backgroundColor: 'lightgray', color: 'gray' },
                  item.status === 'Requesting Cancellation' && { color: 'gray', backgroundColor: '#eee' },
                  { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
                ]}>
                  {item.status}
                </Text>
              </View>
              {item.status === 'Pending' && (
                <TouchableOpacity style={styles.scheduledButton} onPress={() => cancelBooking(item)}>
                  <Text style={styles.cancelButtonText}>Request Cancel →</Text>
                </TouchableOpacity>
              )}
              {item.status === 'Confirmed' && (
                <TouchableOpacity style={styles.scheduledButton} onPress={() => openModal(item)}>
                  <Text style={styles.scheduledText}>View Schedule →</Text>
                </TouchableOpacity>
              )}
              {(item.status === 'Completed' || item.status === 'Missed' || item.status === 'Cancelled') && (
                <TouchableOpacity style={styles.rebookButton} onPress={() => handleRebook(item)}>
                  <Text style={styles.rebookText}>Rebook →</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })}

        {/* ✅ Rescue Transactions */}
        {showRescue && (
          <>
            {filterStatus === 'All' && rescueHistory.length > 0 && (
              <Text style={[styles.subHeader, {}]}>Rescue Transactions</Text>
            )}
            {loadingRescue && <ActivityIndicator size="small" style={{ marginVertical: 10 }} />}
            {!loadingRescue && isRescueTab && rescueHistory.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No rescue transactions</Text>
              </View>
            )}

            {/* ✅ Rescue Card — clickable na */}
            {rescueHistory.map((rescue) => (
              <TouchableOpacity
                key={rescue.tracking_id}
                style={styles.card}
                onPress={() => openRescueModal(rescue)}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.cardTitle}>
                      {rescue.vehicle_type || 'Vehicle'} — {rescue.vehicle_unit || 'N/A'}
                    </Text>
                    <Text style={styles.cardDate}>{formatDate(rescue.updated_at)}</Text>
                  </View>
                  <Text style={[styles.cardStatus, {
                    backgroundColor: '#2563eb', color: 'white',
                    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12
                  }]}>
                    Completed
                  </Text>
                </View>
                <Text style={{ fontSize: 12, marginTop: 4, fontFamily: 'Inter' }}>
                  🔧 {rescue.problem_type || rescue.problem_description || 'N/A'}
                </Text>
                <Text style={{ fontSize: 12, marginTop: 4, fontFamily: 'Inter' }}>
                  Mechanic: {rescue.mechanic_firstname && rescue.mechanic_lastname
                    ? `${rescue.mechanic_firstname} ${rescue.mechanic_lastname}` : 'N/A'}
                </Text>
                <Text style={{ fontSize: 12, marginTop: 4, fontFamily: 'Inter' }}>
                  Rescue Fee: ₱{rescue.rescue_fee ?? 0}
                </Text>
                <Text style={{ fontSize: 11, marginTop: 4, color: rescue.payment_status === 'paid' ? 'green' : '#ef4444', fontFamily: 'Inter' }}>
                  Payment: {rescue.payment_status || 'unpaid'}
                </Text>
                <Text style={{ fontSize: 11, marginTop: 4, color: '#6b7280', fontFamily: 'Inter' }}>Tap to view details →</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        <Text style={styles.footer}></Text>
      </ScrollView>

      {/* Appointment Modal */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { maxHeight: '85%' }]}>
            <Text style={styles.modalTitle}>Appointment Details</Text>
            <ScrollView contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 4 }} showsVerticalScrollIndicator>
              {selectedAppointment && (() => {
                const svcs = getServices(selectedAppointment);
                const isMultiple = svcs.length > 1;
                const total = getTotalPrice(selectedAppointment);
                return (
                  <>
                    <Text style={styles.modalLabel}>{isMultiple ? 'Services (Custom Package):' : 'Service:'}</Text>
                    {isMultiple ? (
                      svcs.map((s, i) => (
                        <View key={i} style={styles.modalServiceRow}>
                          <Text style={styles.modalServiceName}>• {s.name}</Text>
                          <Text style={styles.modalServicePrice}>₱{formatPrice(s.price)}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.modalValue}>{svcs[0]?.name ?? selectedAppointment.service_name}</Text>
                    )}
                    <Text style={styles.modalLabel}>Total Price:</Text>
                    <Text style={[styles.modalValue, { color: '#2F398A', fontWeight: '700' }]}>₱{formatPrice(total)}</Text>
                    <Text style={styles.modalLabel}>Mechanic:</Text>
                    <Text style={styles.modalValue}>
                      {selectedAppointment.mechanic_firstname && selectedAppointment.mechanic_lastname
                        ? `${selectedAppointment.mechanic_firstname} ${selectedAppointment.mechanic_lastname}`
                        : "Any mechanic"}
                    </Text>
                    <Text style={styles.modalLabel}>Schedule:</Text>
                    <Text style={styles.modalValue}>
                      {formatDate(selectedAppointment.schedule_date)}{' '}{formatTimeToAMPM(selectedAppointment.schedule_time)}
                    </Text>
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
                          style={{ width: 200, height: 200, marginVertical: 5, borderRadius: 8 }}
                          resizeMode="contain"
                        />
                      </>
                    )}
                    <Text style={styles.modalLabel}>Created At:</Text>
                    <Text style={styles.modalValue}>{formatDate(selectedAppointment.created_at)}</Text>
                  </>
                );
              })()}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ✅ Rescue Details Modal */}
      <Modal visible={rescueModalVisible} transparent animationType="fade" onRequestClose={() => setRescueModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { maxHeight: '90%' }]}>
            <Text style={styles.modalTitle}>Rescue Details</Text>
            <ScrollView contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 4 }} showsVerticalScrollIndicator>
              {selectedRescue && (
                <>
                  <Text style={styles.modalLabel}>Vehicle Type:</Text>
                  <Text style={styles.modalValue}>{selectedRescue.vehicle_type || 'N/A'}</Text>

                  <Text style={styles.modalLabel}>Vehicle Unit:</Text>
                  <Text style={styles.modalValue}>{selectedRescue.vehicle_unit || 'N/A'}</Text>

                  <Text style={styles.modalLabel}>Problem Type:</Text>
                  <Text style={styles.modalValue}>{selectedRescue.problem_type || 'N/A'}</Text>

                  <Text style={styles.modalLabel}>Problem Description:</Text>
                  <Text style={styles.modalValue}>{selectedRescue.problem_description || 'No description'}</Text>

                  {/* ✅ Problem Image */}
                  {selectedRescue.problem_image_url && (
                    <>
                      <Text style={styles.modalLabel}>Problem Photo:</Text>
                      <Image
                        source={{ uri: `${BASE_URL}${selectedRescue.problem_image_url}` }}
                        style={{ width: '100%', height: 200, marginVertical: 8, borderRadius: 10 }}
                        resizeMode="cover"
                      />
                    </>
                  )}

                  <Text style={styles.modalLabel}>Mechanic:</Text>
                  <Text style={styles.modalValue}>
                    {selectedRescue.mechanic_firstname && selectedRescue.mechanic_lastname
                      ? `${selectedRescue.mechanic_firstname} ${selectedRescue.mechanic_lastname}` : 'N/A'}
                  </Text>

                  {selectedRescue.mechanic_specialty && (
                    <>
                      <Text style={styles.modalLabel}>Specialty:</Text>
                      <Text style={styles.modalValue}>{selectedRescue.mechanic_specialty}</Text>
                    </>
                  )}

                  {selectedRescue.mechanic_phone && (
                    <>
                      <Text style={styles.modalLabel}>Mechanic Phone:</Text>
                      <Text style={styles.modalValue}>{selectedRescue.mechanic_phone}</Text>
                    </>
                  )}

                  <Text style={styles.modalLabel}>Rescue Fee:</Text>
                  <Text style={[styles.modalValue, { color: '#2F398A', fontWeight: '700' }]}>
                    ₱{selectedRescue.rescue_fee ?? 0}
                  </Text>

                  <Text style={styles.modalLabel}>Payment Method:</Text>
                  <Text style={styles.modalValue}>{selectedRescue.payment_method || 'N/A'}</Text>

                  <Text style={styles.modalLabel}>Payment Status:</Text>
                  <Text style={[styles.modalValue, {
                    color: selectedRescue.payment_status === 'paid' ? 'green' : '#ef4444',
                    fontWeight: '600'
                  }]}>
                    {selectedRescue.payment_status || 'unpaid'}
                  </Text>

                  <Text style={styles.modalLabel}>Date:</Text>
                  <Text style={styles.modalValue}>{formatDate(selectedRescue.updated_at)}</Text>
                </>
              )}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseButton} onPress={() => setRescueModalVisible(false)}>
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
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 16,
    fontFamily: 'Inter',
  },
  subHeader: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 8,
    marginTop: -8,
    fontFamily: 'Inter',
  },
  footer: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 5,
    fontFamily: 'Inter',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    opacity: 0.6,
    fontFamily: 'Inter',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    color: 'red',
    fontWeight: '500',
    fontFamily: 'Inter',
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
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter',
  },
  cardMultiTag: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '400',
    fontFamily: 'Inter',
  },
  cardServiceList: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
    marginBottom: 1,
    fontFamily: 'Inter',
  },
  cardDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
    fontFamily: 'Inter',
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F398A',
    marginTop: 2,
    fontFamily: 'Inter',
  },
  cardStatus: {
    fontWeight: '500',
    fontSize: 10,
    fontFamily: 'Inter',
  },
  scheduledButton: {
    marginTop: 8,
    width: '45%',
  },
  scheduledText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9b7cf3',
    fontFamily: 'Inter',
  },
  cancelButtonText: {
    color: '#FF4D4D',
    fontWeight: '500',
    fontSize: 12,
    fontFamily: 'Inter',
  },
  rebookButton: {
    marginTop: 8,
    width: '40%',
  },
  rebookText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4',
    fontFamily: 'Inter',
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 4,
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
    fontFamily: 'Inter',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  filterScroll: {
    marginBottom: 8,
  },
  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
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
    fontFamily: 'Inter',
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    fontFamily: 'Inter',
  },
  modalValue: {
    fontSize: 15,
    marginBottom: 2,
    color: '#1F2937',
    fontFamily: 'Inter',
  },
  modalServiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalServiceName: {
    fontSize: 13,
    color: '#4B5563',
    flex: 1,
    fontFamily: 'Inter',
  },
  modalServicePrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F398A',
    fontFamily: 'Inter',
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
    fontFamily: 'Inter',
  },
});