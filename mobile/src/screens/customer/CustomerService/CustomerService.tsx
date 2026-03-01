// Limitation sa pagpili ng Services siguro 3 Services lang
// mag add ng Check up DIagnosis service hanap muna picture

import { StyleSheet, Text, TouchableOpacity, Image, View, FlatList, RefreshControl, Modal, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';

import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getServices } from '../../../services/workingservice.Service';
import { Service, ISelectServiceResponse, IMechanic } from '../../../types/serviceInterface';
import IP_ADDRESS from "../../../api/IpAddress";

const BASE_URL = `${IP_ADDRESS}`;

const CustomerService = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Service[]>([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res: ISelectServiceResponse = await getServices();
        setServices(res.services ?? []);
      } catch (error: any) {
        console.error('Error fetching services:', error.message || error);
        setServices([]);
        setMechanics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const res: ISelectServiceResponse = await getServices();
      setServices(res.services ?? []);
      setMechanics(res.mechanics ?? []);
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const bookingNext = (service: Service) => {
    const servicesToSend = [service, ...selectedItems.filter(s => s.service_id !== service.service_id)];
    navigation.navigate('CustomerBooking', { services: servicesToSend });
  };

  const toggleItem = (service: Service) => {
    setSelectedItems(prev =>
      prev.some(s => s.service_id === service.service_id)
        ? prev.filter(s => s.service_id !== service.service_id)
        : [...prev, service]
    );
  };

  const isItemSelected = (service: Service) =>
    selectedItems.some(s => s.service_id === service.service_id);

  const proceedCustomize = () => {
    if (selectedItems.length === 0) return;
    setModalVisible(false);
    navigation.navigate('CustomerBooking', { services: selectedItems });
  };


  const formatPrice = (price: string | number | undefined) => {
    if (price === undefined || price === null) return '—';
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return isNaN(num) ? '—' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  };


  const selectedTotal = selectedItems.reduce((sum, s) => {
    const p = typeof s.price === 'string' ? parseFloat(s.price) : (s.price ?? 0);
    return sum + (isNaN(p) ? 0 : p);
  }, 0);

  const renderItem = ({ item }: { item: Service }) => (
    <TouchableOpacity style={styles.card} onPress={() => bookingNext(item)}>
      <View style={styles.cardImageContainer}>
        {item.image_url ? (
          <Image source={{ uri: `${BASE_URL}${item.image_url}` }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.cardImageFallback]}>
            <Text style={styles.cardImageFallbackText}>{item.name}</Text>
          </View>
        )}
        <View style={styles.overlay}>
          <Text style={styles.overlayText}>{item.name}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardPrice}>{formatPrice(item.price)}</Text>
        <Text style={styles.cardTap}>Tap to book →</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>

      {/* CUSTOMIZE BANNER */}
      {/* need adjust the design */}
      <TouchableOpacity style={styles.customizeBanner} onPress={() => setModalVisible(true)}>
        <View style={styles.customizeTextGroup}>
          <Text style={styles.customizeTitle}>Customize Your Service</Text>
          <Text style={styles.customizeSubtitle}>Choose what you want</Text>
        </View>
        <View style={styles.customizeBadgeWrapper}>
          {selectedItems.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{selectedItems.length}</Text>
            </View>
          )}
          <Text style={styles.customizeArrow}>›</Text>
        </View>
      </TouchableOpacity>

      {/* CHECKLIST MODAL */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Customize Items</Text>
            <Text style={styles.modalSubtitle}>Choose what you want</Text>

            <ScrollView style={styles.checklistScroll} showsVerticalScrollIndicator={false}>
              {services.map(item => {
                const selected = isItemSelected(item);
                return (
                  <TouchableOpacity
                    key={String(item.service_id)}
                    style={[styles.checklistItem, selected && styles.checklistItemSelected]}
                    onPress={() => toggleItem(item)}
                  >
                    <View style={[styles.checkbox, selected && styles.checkboxChecked]}>
                      {selected && <Text style={styles.checkmark}>✓</Text>}
                    </View>

                    <View style={styles.checklistInfo}>
                      <Text style={[styles.checklistLabel, selected && styles.checklistLabelSelected]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.checklistPrice, selected && styles.checklistPriceSelected]}>
                        {formatPrice(item.price)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedItems.length > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total ({selectedItems.length} service{selectedItems.length > 1 ? 's' : ''})</Text>
                <Text style={styles.totalValue}>
                  ₱{selectedTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setSelectedItems([]); setModalVisible(false); }}
              >
                <Text style={styles.cancelBtnText}>I-clear & Isara</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.proceedBtn, selectedItems.length === 0 && styles.proceedBtnDisabled]}
                onPress={proceedCustomize}
                disabled={selectedItems.length === 0}
              >
                <Text style={styles.proceedBtnText}>
                  Proceed {selectedItems.length > 0 ? `(${selectedItems.length})` : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {loading ? (
        <Text style={styles.loadingText}>Loading services...</Text>
      ) : (
        <FlatList
          data={services}
          renderItem={renderItem}
          keyExtractor={(item) => String(item.service_id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>No services found</Text>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default CustomerService;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#777',
  },

  customizeBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: '#2F398A',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
  },
  customizeTextGroup: { flex: 1 },
  customizeTitle: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  customizeSubtitle: { color: '#c9cef5', fontSize: 12, marginTop: 2 },
  customizeBadgeWrapper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { color: '#2F398A', fontWeight: 'bold', fontSize: 12 },
  customizeArrow: { color: '#fff', fontSize: 28, lineHeight: 30 },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  cardImageContainer: {
    width: '100%',
    height: 150,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardImageFallback: {
    backgroundColor: '#e6e6e6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImageFallbackText: { color: '#777', fontWeight: '600' },
  overlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  overlayText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2F398A',
  },
  cardTap: {
    fontSize: 12,
    color: '#aaa',
  },

  // ── Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 32,
    maxHeight: '80%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#2F398A', textAlign: 'center' },
  modalSubtitle: { fontSize: 13, color: '#888', textAlign: 'center', marginBottom: 16, marginTop: 4 },
  checklistScroll: { maxHeight: 350 },

  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#f4f4f4',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  checklistItemSelected: {
    backgroundColor: '#eef0fc',
    borderColor: '#2F398A',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#bbb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: '#2F398A', borderColor: '#2F398A' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  checklistInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checklistLabel: { fontSize: 14, color: '#444' },
  checklistLabelSelected: { color: '#2F398A', fontWeight: '600' },
  checklistPrice: { fontSize: 13, color: '#888', fontWeight: '500' },
  checklistPriceSelected: { color: '#2F398A', fontWeight: '700' },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  totalLabel: { fontSize: 14, color: '#555', fontWeight: '600' },
  totalValue: { fontSize: 16, color: '#2F398A', fontWeight: '800' },

  // ── Action Buttons ──
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  cancelBtnText: { color: '#888', fontWeight: '600' },
  proceedBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#2F398A',
    alignItems: 'center',
  },
  proceedBtnDisabled: { backgroundColor: '#a0a8d4' },
  proceedBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
}); 