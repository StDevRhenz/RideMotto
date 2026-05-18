// Now here the problem is hindi ung discounted ung napupunta rito sa CustomerBooking
// need to fix
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Image,
  Modal,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';

// Navigation
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Safe area + Calendar
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import type { DateData } from 'react-native-calendars';
import {
  Service,
  IMechanic,
  ITimeSlotAvailability,
  IUnavailableDate,
} from '../../../types/serviceInterface';
import {
  getMechanics,
  getAvailableSlots,
  getUnavailableDates,
} from '../../../services/workingservice.Service';

// Default image for Custom Package
import CustomizeServiceImage from '../../../../assets/images/customizeService.jpg';
import IP_ADDRESS from '../../../api/IpAddress';

const BASE_URL = `${IP_ADDRESS}`;

// ─── Types ────────────────────────────────────────────────────────────────────

type DayStatus = 'available' | 'full' | 'unavailable' | 'selected' | 'disabled';

// ─── Date helpers ─────────────────────────────────────────────────────────────

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getBookingWeekStart = (date: Date): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const dayOfWeek = d.getDay();
  if (dayOfWeek === 0) {
    d.setDate(d.getDate() + 1); // Sunday → next Monday
  } else {
    d.setDate(d.getDate() - (dayOfWeek - 1)); // roll back to Monday
  }
  return d;
};

const getBookingWeekEnd = (start: Date): Date => {
  const end = new Date(start);
  end.setDate(start.getDate() + 13); // 2 weeks
  return end;
};

const timeStringToHour = (time: string): number => {
  const [hourStr, rest] = time.split(':');
  const ampm = rest.split(' ')[1];
  let hour = parseInt(hourStr, 10);
  if (ampm === 'PM' && hour !== 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return hour;
};

/**
 * Converts a UTC ISO string to a local YYYY-MM-DD string using the device's
 * timezone, fixing the UTC+8 off-by-one issue.
 */
const isoToLocalDateString = (iso: string): string => {
  return formatDate(new Date(iso));
};

/**
 * Returns true if the given dateString (YYYY-MM-DD) falls within
 * any of the unavailable date ranges.
 */
const isDateUnavailable = (
  dateString: string,
  unavailableDates: IUnavailableDate[],
): boolean => {
  return unavailableDates.some(({ start_date, end_date }) => {
    const start = isoToLocalDateString(start_date);
    const end = isoToLocalDateString(end_date);
    return dateString >= start && dateString <= end;
  });
};

// ─────────────────────────────────────────────────────────────────────────────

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

  // ── Booking window ──
  const today = new Date();
  const todayString = formatDate(today);
  const isSunday = today.getDay() === 0;
  const weekStart = getBookingWeekStart(today);
  const weekEnd = getBookingWeekEnd(weekStart);
  const weekStartString = formatDate(weekStart);
  const weekEndString = formatDate(weekEnd);

  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedMechanic, setSelectedMechanic] = useState<IMechanic | null>(null);
  const [errorMsg, setErrorMsg] = useState<{ date?: boolean; time?: boolean; payment?: boolean }>({});
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [slots, setSlots] = useState<ITimeSlotAvailability[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string>('');
  const [fullyBookedDays, setFullyBookedDays] = useState<Record<string, boolean>>({});

  // ── Unavailable dates from the store ──
  const [unavailableDates, setUnavailableDates] = useState<IUnavailableDate[]>([]);
  const [unavailableDatesLoading, setUnavailableDatesLoading] = useState(true);

  // ── Filter out past slots when selected date is today ──
  const getVisibleSlots = (allSlots: ITimeSlotAvailability[]): ITimeSlotAvailability[] => {
    if (selectedDate !== todayString) return allSlots;
    const currentHour = new Date().getHours();
    return allSlots.filter(slot => timeStringToHour(slot.time) > currentHour);
  };

  // ── Fetch unavailable dates on mount ──
  useEffect(() => {
    const fetchUnavailableDates = async () => {
      setUnavailableDatesLoading(true);
      try {
        const data = await getUnavailableDates();
        setUnavailableDates(data);
      } catch (error: any) {
        console.error('Error fetching unavailable dates:', error.message || error);
        setUnavailableDates([]);
      } finally {
        setUnavailableDatesLoading(false);
      }
    };
    fetchUnavailableDates();
  }, []);

  // ── Fetch mechanics on mount ──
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

  // ── Pre-fetch availability for all 14 days in the booking window ──
  useEffect(() => {
    const prefetchWeek = async () => {
      const results: Record<string, boolean> = {};

      const days: string[] = [];
      for (let i = 0; i < 14; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        days.push(formatDate(d));
      }

      await Promise.all(
        days.map(async day => {
          if (!isSunday && day < todayString) return;
          try {
            const data = await getAvailableSlots(day);
            const relevantSlots =
              day === todayString
                ? data.slots.filter(s => timeStringToHour(s.time) > new Date().getHours())
                : data.slots;
            const allFull =
              relevantSlots.length > 0 && relevantSlots.every(s => !s.available);
            results[day] = allFull;
          } catch {
            results[day] = false;
          }
        }),
      );

      setFullyBookedDays(results);
    };

    prefetchWeek();
  }, []);

  // ── Fetch slots whenever selected date changes ──
  useEffect(() => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSlotsError('');
      try {
        const data = await getAvailableSlots(selectedDate);
        setSlots(data.slots);
      } catch (error: any) {
        console.error('Error fetching slots:', error.message || error);
        setSlotsError('Failed to load available slots. Pull down to retry.');
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchSlots();
  }, [selectedDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const [mechanicsList, unavailableData] = await Promise.all([
        getMechanics(),
        getUnavailableDates(),
      ]);
      setMechanics(mechanicsList);
      setUnavailableDates(unavailableData);
      if (selectedDate) {
        const data = await getAvailableSlots(selectedDate);
        setSlots(data.slots);
      }
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleReserve = () => {
    const errors = {
      date: !selectedDate,
      time: !selectedTime,
      payment: !paymentMethod,
    };
    setErrorMsg(errors);
    if (errors.date || errors.time || errors.payment) return;

    navigation.navigate('CustomerBookingConfirmation', {
      services,
      selectedMechanic,
      selectedDate,
      selectedTime,
      price: totalPrice,
      paymentMethod,
    });
  };

  // ── Derive the status for a given date string ──────────────────────────────
  // This replaces buildMarkedDates() — status is computed on demand inside
  // renderDay so no markedDates prop is needed at all.
  const getDayStatus = (dateStr: string): DayStatus => {
    if (dateStr < todayString || dateStr > weekEndString) return 'disabled';
    if (isDateUnavailable(dateStr, unavailableDates)) return 'unavailable';
    if (fullyBookedDays[dateStr]) return 'full';
    if (dateStr === selectedDate) return 'selected';
    return 'available';
  };

  // ── Custom day renderer ────────────────────────────────────────────────────
  // DayProps is the proper type for dayComponent — no `any` needed.
  const renderDay = ({ date }: { date?: DateData; onPress?: () => void; marking?: object }) => {
    const dateStr = date?.dateString ?? '';
    const dayNum = date?.day ?? 0;

    if (!dateStr) return <View style={dayStyles.cell} />;

    const status = getDayStatus(dateStr);

    if (status === 'disabled') {
      return (
        <View style={dayStyles.cell}>
          <Text style={dayStyles.textDisabled}>{dayNum}</Text>
        </View>
      );
    }

    if (status === 'unavailable') {
      return (
        <TouchableOpacity disabled style={dayStyles.cell}>
          <View style={dayStyles.bgRed}>
            <Text style={dayStyles.textRed}>{dayNum}</Text>
          </View>
        </TouchableOpacity>
      );
    }

    if (status === 'full') {
      return (
        <TouchableOpacity disabled style={dayStyles.cell}>
          <View style={dayStyles.bgGrey}>
            <Text style={dayStyles.textGrey}>{dayNum}</Text>
          </View>
        </TouchableOpacity>
      );
    }

    if (status === 'selected') {
      return (
        <TouchableOpacity
          style={dayStyles.cell}
          onPress={() => {
            setSelectedDate(dateStr);
            setSelectedTime('');
          }}
        >
          <View style={dayStyles.bgBlue}>
            <Text style={dayStyles.textWhite}>{dayNum}</Text>
          </View>
          <View style={dayStyles.greenDot} />
        </TouchableOpacity>
      );
    }

    // 'available'
    return (
      <TouchableOpacity
        style={dayStyles.cell}
        onPress={() => {
          setSelectedDate(dateStr);
          setSelectedTime('');
        }}
      >
        <Text style={dayStyles.textNormal}>{dayNum}</Text>
        <View style={dayStyles.greenDot} />
      </TouchableOpacity>
    );
  };

  // ── Slot style helpers ──
  const getSlotContainerStyle = (slot: ITimeSlotAvailability) => {
    if (!slot.available) return styles.timeSlotButtonFull;
    if (selectedTime === slot.time) return styles.timeSlotButtonSelected;
    if (slot.remaining <= 2) return styles.timeSlotButtonAlmostFull;
    return styles.timeSlotButton;
  };

  const getSlotTimeTextStyle = (slot: ITimeSlotAvailability) => {
    if (!slot.available) return styles.timeSlotTextFull;
    if (selectedTime === slot.time) return styles.timeSlotTextSelected;
    if (slot.remaining <= 2) return styles.timeSlotTextAlmostFull;
    return styles.timeSlotText;
  };

  const getSlotSubLabelStyle = (slot: ITimeSlotAvailability) => {
    if (!slot.available) return styles.slotFullLabel;
    if (selectedTime === slot.time) return styles.slotSubLabelSelected;
    return styles.slotAlmostFullLabel;
  };

  const visibleSlots = getVisibleSlots(slots);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: RESERVE_BAR_HEIGHT + insets.bottom + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* ── Header Image ── */}
        <View style={styles.headersection}>
          {isMultiple ? (
            <Image source={CustomizeServiceImage} style={styles.serviceImage} resizeMode="cover" />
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
          {isMultiple && <View style={styles.imageOverlay} />}
        </View>

        <View style={styles.booking}>

          {/* ── Service Info ── */}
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
              <Text style={styles.serviceDescription}>{services.length} services selected</Text>
              <View style={styles.serviceTagsContainer}>
                {services.map(s => (
                  <View key={String(s.service_id)} style={styles.serviceTag}>
                    <Text style={styles.serviceTagName}>{s.name}</Text>
                    {s.price !== undefined && (
                      <Text style={styles.serviceTagPrice}>{formatPrice(s.price)}</Text>
                    )}
                  </View>
                ))}
              </View>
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
                  onPress={() => {
                    setSelectedMechanic(null);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>Any</Text>
                </TouchableOpacity>
                {mechanics.map(m => (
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

          {/* ── Calendar ── */}
          <Text style={styles.sectionLabel}>
            Schedule Date {errorMsg.date && <Text style={{ color: 'red' }}>*</Text>}
          </Text>
          <Text style={styles.timeHint}>
            Book within the next 2 weeks ({todayString} – {weekEndString})
          </Text>

          {/* Calendar legend */}
          <View style={styles.calendarLegendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#22c55e' }]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#bbb' }]} />
              <Text style={styles.legendText}>Fully booked</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#e05252' }]} />
              <Text style={styles.legendText}>Unavailable</Text>
            </View>
          </View>

          {unavailableDatesLoading ? (
            <View style={styles.slotsLoadingContainer}>
              <ActivityIndicator size="small" color="#2F398A" />
              <Text style={styles.slotsLoadingText}>Loading calendar...</Text>
            </View>
          ) : (
            <View style={{ alignItems: 'center', marginVertical: 12 }}>
              <Calendar
                style={{ alignSelf: 'center', width: 320, borderRadius: 8 }}
                onDayPress={(day: DateData) => {
                  const status = getDayStatus(day.dateString);
                  if (status === 'disabled' || status === 'unavailable' || status === 'full') return;
                  setSelectedDate(day.dateString);
                  setSelectedTime('');
                }}
                dayComponent={renderDay}
                minDate={todayString}
                maxDate={weekEndString}
                hideArrows={false}
                enableSwipeMonths={true}
                theme={{
                  todayTextColor: '#2F398A',
                  arrowColor: '#2F398A',
                  selectedDayBackgroundColor: '#2F398A',
                  selectedDayTextColor: '#FFFFFF',
                }}
              />
            </View>
          )}

          {/* ── Time Slot Picker ── */}
          <Text style={styles.sectionLabel}>
            Schedule Time {errorMsg.time && <Text style={{ color: 'red' }}>*</Text>}
          </Text>

          {!selectedDate ? (
            <Text style={styles.timeHint}>Select a date first to see available slots.</Text>
          ) : slotsLoading ? (
            <View style={styles.slotsLoadingContainer}>
              <ActivityIndicator size="small" color="#2F398A" />
              <Text style={styles.slotsLoadingText}>Checking available slots...</Text>
            </View>
          ) : slotsError ? (
            <Text style={styles.slotsErrorText}>{slotsError}</Text>
          ) : visibleSlots.length === 0 ? (
            <Text style={styles.slotsErrorText}>
              No more available slots for today. Please select another day.
            </Text>
          ) : (
            <>
              {/* Slot legend */}
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#2F398A' }]} />
                  <Text style={styles.legendText}>Selected</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFFFFF', borderColor: '#2F398A', borderWidth: 1 }]} />
                  <Text style={styles.legendText}>Available</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#ddd' }]} />
                  <Text style={styles.legendText}>Full</Text>
                </View>
              </View>

              <View style={styles.timeSlotGrid}>
                {visibleSlots.map(slot => (
                  <TouchableOpacity
                    key={slot.time}
                    disabled={!slot.available}
                    style={getSlotContainerStyle(slot)}
                    onPress={() => setSelectedTime(slot.time)}
                  >
                    <Text style={getSlotTimeTextStyle(slot)}>{slot.time}</Text>
                    {!slot.available && <Text style={styles.slotFullLabel}>Full</Text>}
                    {slot.available && slot.remaining <= 2 && (
                      <Text style={getSlotSubLabelStyle(slot)}>
                        {slot.remaining} {slot.remaining === 1 ? 'slot' : 'slots'} left
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* ── Payment Method ── */}
          <Text style={[styles.sectionLabel, { marginTop: 8 }]}>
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
                {['G-cash', 'Cash'].map(method => (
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

      {/* Reserve Bar */}
      <View
        style={[
          styles.reservecontainer,
          { paddingBottom: insets.bottom, height: RESERVE_BAR_HEIGHT + insets.bottom },
        ]}
      >
        <View style={styles.reserveLeft}>
          <Text style={styles.reserveLabel}>Total</Text>
          <Text style={styles.reservetext}>
            ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </Text>
        </View>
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
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(47, 57, 138, 0.6)',
    paddingVertical: 10,
    alignItems: 'center',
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
  timeHint: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 8,
  },
  calendarLegendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
    marginTop: 6,
  },
  slotsLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 12,
  },
  slotsLoadingText: {
    fontSize: 13,
    color: '#888',
  },
  slotsErrorText: {
    fontSize: 13,
    color: '#e05252',
    marginVertical: 8,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
  timeSlotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 12,
  },
  timeSlotButton: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2F398A',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  timeSlotText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F398A',
  },
  timeSlotButtonSelected: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2F398A',
    alignItems: 'center',
    backgroundColor: '#2F398A',
  },
  timeSlotTextSelected: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  slotSubLabelSelected: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
    marginTop: 2,
    opacity: 0.85,
  },
  timeSlotButtonAlmostFull: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2F398A',
    alignItems: 'center',
    backgroundColor: '#fff8f4',
  },
  timeSlotTextAlmostFull: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F398A',
  },
  slotAlmostFullLabel: {
    fontSize: 10,
    color: '#2F398A',
    fontWeight: '600',
    marginTop: 2,
  },
  timeSlotButtonFull: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  timeSlotTextFull: {
    fontSize: 13,
    fontWeight: '600',
    color: '#bbb',
  },
  slotFullLabel: {
    fontSize: 10,
    color: '#bbb',
    fontWeight: '600',
    marginTop: 2,
  },
  reservecontainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#2F398A',
    paddingHorizontal: 24,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    elevation: 1,
  },
  reserveLeft: {
    flexDirection: 'column',
    gap: 2,
  },
  reserveLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  reservetext: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  reservebutton: {
    backgroundColor: '#F9833A',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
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

// ── Custom day cell styles ────────────────────────────────────────────────────
const dayStyles = StyleSheet.create({
  cell: {
    width: 36,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Number styles
  textNormal: {
    fontSize: 14,
    color: '#222',
    fontWeight: '500',
  },
  textDisabled: {
    fontSize: 14,
    color: '#d0d0d0',
  },
  textWhite: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '700',
  },
  textRed: {
    fontSize: 14,
    color: '#e05252',
    // textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  textGrey: {
    fontSize: 14,
    color: '#bbb',
    // textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  // Background containers
  bgBlue: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2F398A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgRed: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fce8e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgGrey: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Green dot below the number
  greenDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#22c55e',
    marginTop: 2,
  },
});