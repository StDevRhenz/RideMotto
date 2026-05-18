// Limitation sa pagpili ng Services siguro 3 Services lang
// mag add ng Check up DIagnosis service hanap muna picture
import {
  StyleSheet, Text, TouchableOpacity, Image, View,
  FlatList, RefreshControl,
  Animated, Vibration,
} from 'react-native';
import React, { useEffect, useState, useRef } from 'react';

import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getServices } from '../../../services/workingservice.Service';
import { Service, ISelectServiceResponse, IMechanic } from '../../../types/serviceInterface';
import IP_ADDRESS from "../../../api/IpAddress";

const BASE_URL = `${IP_ADDRESS}`;

// ── Utility helpers for discount calculations ──────────────────────────────
const toNumber = (value: number | string | undefined | null) => {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = typeof value === 'number' ? value : parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatPrice = (price: string | number | undefined) => {
  if (price === undefined || price === null) return '—';
  const num = typeof price === 'string' ? parseFloat(price) : price;
  return isNaN(num) ? '—' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
};

const getDiscountedPrice = (item: Pick<Service, 'price' | 'discount_type' | 'discount_value'>) => {
  const price = toNumber(item.price);
  const discountValue = toNumber(item.discount_value);

  if (!item.discount_type || item.discount_type === 'none' || discountValue <= 0) return price;
  if (item.discount_type === 'percentage') return Math.max(0, price - (price * discountValue / 100));
  return Math.max(0, price - discountValue);
};

const hasDiscount = (item: Pick<Service, 'discount_type' | 'discount_value'>) => {
  return Boolean(item.discount_type && item.discount_type !== 'none' && toNumber(item.discount_value) > 0);
};

const formatDiscountLabel = (item: Pick<Service, 'discount_type' | 'discount_value'>) => {
  if (!hasDiscount(item)) return null;
  const value = toNumber(item.discount_value);
  return item.discount_type === 'percentage' ? `${value}% OFF` : `₱${value.toLocaleString('en-PH')} OFF`;
};

// ── Per-card component so each can hold its own scale ref ──────────────────
const ServiceCard = ({
  item,
  isSelected,
  isSelectionMode,
  onPress,
  onLongPress,
}: {
  item: Service;
  isSelected: boolean;
  isSelectionMode: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, styles.cardWrapper]}>
      <TouchableOpacity
        style={[styles.card, isSelected && styles.cardSelected]}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        delayLongPress={350}
        activeOpacity={0.9}
      >
        <View style={styles.cardImageContainer}>
          {item.image_url ? (
            <Image
              source={{ uri: `${BASE_URL}${item.image_url}` }}
              style={styles.cardImage}
            />
          ) : (
            <View style={[styles.cardImage, styles.cardImageFallback]}>
              <Text style={styles.cardImageFallbackText}>{item.name}</Text>
            </View>
          )}

          {/* Dark overlay with name */}
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>{item.name}</Text>
          </View>

          {/* Selection checkmark badge */}
          {isSelected && (
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedCheck}>✓</Text>
            </View>
          )}

          {/* Blue tint when selected */}
          {isSelected && <View style={styles.selectedTint} />}
        </View>

        <View style={styles.cardFooter}>
          <View>
            {hasDiscount(item) && (
              <Text style={styles.cardDiscountPrice}>
                {formatPrice(getDiscountedPrice(item))}
              </Text>
            )}
            <Text style={[styles.cardPrice, isSelected && styles.cardPriceSelected, hasDiscount(item) && styles.cardOriginalPrice]}>
              {formatPrice(item.price)}
            </Text>
            {hasDiscount(item) && (
              <Text style={styles.cardDiscountLabel}>{formatDiscountLabel(item)}</Text>
            )}
          </View>
          <Text style={styles.cardTap}>
            {isSelectionMode
              ? (isSelected ? 'Tap to deselect' : 'Tap to add')
              : 'Tap to book · Hold to select'}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ── Main Screen ────────────────────────────────────────────────────────────
const CustomerService = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [mechanics, setMechanics] = useState<IMechanic[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Service[]>([]);
  const [selectMode, setSelectMode] = useState(false);

  // selection mode = either user tapped Select button OR long-pressed a card
  const isSelectionMode = selectMode || selectedItems.length > 0;
  const MAX_SELECTION = 3;

  const enterSelectMode = () => setSelectMode(true);
  const exitSelectMode = () => { setSelectMode(false); setSelectedItems([]); };

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res: ISelectServiceResponse = await getServices();
        setServices(sortServicesByPriority(res.services ?? []));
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
      setServices(sortServicesByPriority(res.services ?? []));
      setMechanics(res.mechanics ?? []);
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const bookingNext = (service: Service) => {
    if (isSelectionMode) {
      // In selection mode — tap just toggles
      toggleItem(service);
      return;
    }
    // Normal mode — tap goes straight to booking. Pass discounted price when applicable.
    const payloadService: Service = hasDiscount(service)
      ? { ...service, price: getDiscountedPrice(service) }
      : service;
    navigation.navigate('CustomerBooking', { services: [payloadService] });
  };

  const handleLongPress = (service: Service) => {
    // Long press always enters/toggles selection
    toggleItem(service);
  };

  const toggleItem = (service: Service) => {
    Vibration.vibrate(30);
    setSelectedItems(prev => {
      const alreadySelected = prev.some(s => s.service_id === service.service_id);
      if (alreadySelected) return prev.filter(s => s.service_id !== service.service_id);
      if (prev.length >= MAX_SELECTION) return prev;
      return [...prev, service];
    });
  };

  const isItemSelected = (service: Service) =>
    selectedItems.some(s => s.service_id === service.service_id);

  const proceedWithSelected = () => {
    if (selectedItems.length === 0) return;
    const payload = selectedItems.map(s => (hasDiscount(s) ? { ...s, price: getDiscountedPrice(s) } : s));
    navigation.navigate('CustomerBooking', { services: payload });
  };

  const clearSelection = () => exitSelectMode();

  const sortServicesByPriority = (servicesList: Service[]) => {
    if (!servicesList || servicesList.length === 0) return [];

    return [...servicesList].sort((a, b) => {
      if (!a || !b) return 0;

      const aDiscounted = hasDiscount(a);
      const bDiscounted = hasDiscount(b);

      if (aDiscounted !== bDiscounted) {
        return aDiscounted ? -1 : 1;
      }

      const aAvailable = a.availability === true;
      const bAvailable = b.availability === true;

      if (aAvailable !== bAvailable) {
        return aAvailable ? -1 : 1;
      }

      return 0;
    });
  };

  const selectedTotal = selectedItems.reduce((sum, s) => {
    const priceToUse = hasDiscount(s) ? getDiscountedPrice(s) : (s.price ?? 0);
    const p = typeof priceToUse === 'string' ? parseFloat(priceToUse) : priceToUse;
    return sum + (isNaN(p) ? 0 : p);
  }, 0);

  return (
    <SafeAreaView style={styles.container}>

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Appointment Services</Text>
        {/* <TouchableOpacity
          onPress={isSelectionMode ? exitSelectMode : enterSelectMode}
          style={styles.headerSelectBtn}
          activeOpacity={0.75}
        >
          <Text style={styles.headerSelectBtnText}>
            {isSelectionMode ? 'Cancel' : 'Select'}
          </Text>
        </TouchableOpacity> */}
      </View>

      {/* ── SELECTION BAR (shown when in selection mode) ── */}
      {isSelectionMode && (
        <View style={styles.selectionBar}>
          <TouchableOpacity onPress={clearSelection} style={styles.selectionClear}>
            <Text style={styles.selectionClearText}>✕ Clear</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── SERVICE LIST ── */}
      {loading ? (
        <Text style={styles.loadingText}>Loading services...</Text>
      ) : (
        <FlatList
          data={services}
          renderItem={({ item }) => (
            <ServiceCard
              item={item}
              isSelected={isItemSelected(item)}
              isSelectionMode={isSelectionMode}
              onPress={() => bookingNext(item)}
              onLongPress={() => handleLongPress(item)}
            />
          )}
          keyExtractor={(item) => String(item.service_id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>No services found</Text>
          )}
        />
      )}

      {/* ── BOTTOM STICKY BAR (always visible) ── */}
      <View style={styles.bottomBar}>
        {selectedItems.length > 0 ? (
          <>
            <View>
              <Text style={styles.bottomBarCount}>
                {selectedItems.length}/{MAX_SELECTION} service{selectedItems.length > 1 ? 's' : ''} selected
              </Text>
              <Text style={styles.bottomBarTotal}>
                ₱{selectedTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.bottomBarBtn}
              onPress={proceedWithSelected}
              activeOpacity={0.85}
            >
              <Text style={styles.bottomBarBtnText}>View Appointment</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.bottomBarIdle}>
            <Text style={styles.bottomBarIdleTitle}>Select a Service</Text>
            <Text style={styles.bottomBarIdleHint}>
              {isSelectionMode ? 'Tap a card to add it · Up to 3 services' : 'Click or Select to choose multiple services'}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default CustomerService;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f8',
  },

  // ── Header ──────────────────────────────────────────────────
  header: {
    backgroundColor: '#2F398A',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  headerSelectBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  headerSelectBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },

  // ── Inline Selection Bar ─────────────────────────────────────
  selectionBar: {
    backgroundColor: '#1a2260',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  selectionClear: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  selectionClearText: { color: '#a0aad8', fontSize: 13, fontWeight: '600' },
  selectionCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  selectionBadge: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    minWidth: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 7,
  },
  selectionBadgeText: { color: '#1a2260', fontWeight: '800', fontSize: 13 },
  selectionLabel: { color: '#fff', fontSize: 13, fontWeight: '600' },
  selectionProceed: {
    backgroundColor: '#FFD700',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  selectionProceedText: { color: '#1a2260', fontWeight: '800', fontSize: 13 },

  // ── List ────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 100,
  },
  loadingText: { textAlign: 'center', marginTop: 20, color: '#777' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#777' },

  // ── Card ────────────────────────────────────────────────────
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    borderWidth: 2.5,
    borderColor: 'transparent',
    shadowColor: '#2F398A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardSelected: {
    borderColor: '#2F398A',
    elevation: 6,
    shadowOpacity: 0.2,
  },
  cardImageContainer: {
    width: '100%',
    height: 155,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardImageFallback: {
    backgroundColor: '#d8dce8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImageFallbackText: { color: '#555', fontWeight: '600' },

  overlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.42)',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  overlayText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // Blue tint overlay when selected
  selectedTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(47,57,138,0.18)',
  },

  // Checkmark badge
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2F398A',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  selectedCheck: { color: '#fff', fontSize: 15, fontWeight: '900' },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  cardPrice: { fontSize: 16, fontWeight: '700', color: '#2F398A' },
  cardPriceSelected: { color: '#1a2260' },
  cardDiscountPrice: { fontSize: 14, fontWeight: '800', color: '#dc2626', marginBottom: 2 },
  cardOriginalPrice: { fontSize: 13, fontWeight: '600', color: '#999', textDecorationLine: 'line-through' },
  cardDiscountLabel: { fontSize: 10, fontWeight: '700', color: '#16a34a', marginTop: 2 },
  cardTap: { fontSize: 11, color: '#aaa' },

  // ── Bottom Sticky Bar ───────────────────────────────────────
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#2F398A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingBottom: 5,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
  },
  bottomBarIdle: { flex: 1 },
  bottomBarIdleTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  bottomBarIdleHint: { color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 3 },
  bottomBarCount: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  bottomBarTotal: { color: '#FFD700', fontSize: 18, fontWeight: '800', marginTop: 1 },
  bottomBarBtn: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  bottomBarBtnText: { color: '#1a2260', fontWeight: '800', fontSize: 14 },
});