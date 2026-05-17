import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList, Dimensions, Modal, RefreshControl } from 'react-native';
import React, { useEffect, useMemo, useState, useRef } from 'react';

// For Screen Navigation (Important)
// import { Animated } from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import pinloc from '../../../assets/images/pinloc.png';
import header from '../../../assets/images/header.jpg';
// import { getUserSession } from "../../utils/authStorage";
import { getProducts } from '../../services/productsService';
import { getServices } from '../../services/workingservice.Service';
import IP_ADDRESS from "../../api/IpAddress";
import { useAuthStore } from '../../store/useAuthStore';
import { getAllUserInfoRequests } from '../../services/authService';
// import { useCustomerSocket } from './useCustomerSocket';

const BASE_URL = `${IP_ADDRESS}`;

const CustomerHome = () => {
    // // Listen for tracking_status_update
    // useCustomerSocket((data) => {
    //   // You can update UI or state here based on status
    //   // Example: show a toast, update a status bar, or trigger a refresh
    //   console.log('📡 tracking_status_update:', data);
    //   // Optionally, you can call onRefresh() or set a status state
    // });
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const [products, setProducts] = useState<any[]>([]);
  const [bookServiceItems, setBookServiceItems] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const hasProductDiscount = (product: any) => {
    const discountType = product?.discount_type;
    const discountValue = Number(product?.discount_value);

    return Boolean(
      discountType &&
      discountType !== 'none' &&
      Number.isFinite(discountValue) &&
      discountValue > 0
    );
  };

  const sortProductsByPriority = (productsList: any[]) => {
    if (!productsList || productsList.length === 0) return [];

    return [...productsList].sort((a, b) => {
      if (!a || !b) return 0;

      const aDiscounted = hasProductDiscount(a);
      const bDiscounted = hasProductDiscount(b);

      if (aDiscounted !== bDiscounted) {
        return aDiscounted ? -1 : 1;
      }

      const aAvailable = a.availability === true || a.availability === 'true' || a.availability === 1;
      const bAvailable = b.availability === true || b.availability === 'true' || b.availability === 1;

      if (aAvailable !== bAvailable) {
        return aAvailable ? -1 : 1;
      }

      return String(a.productname || '').localeCompare(String(b.productname || ''));
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      const user = useAuthStore.getState().user;
      if (!user) throw new Error("User not found");

      const productRes = await getProducts();
      const sortedProducts = sortProductsByPriority(productRes.products || []);
      setProducts(sortedProducts);

      const servicesRes = await getServices();
      const firstFour = (servicesRes.services || []).slice(0, 4);
      setBookServiceItems(firstFour);

      const result = await getAllUserInfoRequests({ user_id: Number(user.user_id) });
      if (result?.user) {
        setUser({
          ...result.user,
          token: user.token,
          refreshToken: user.refreshToken,
        });
      }
    } catch (error) {
      console.log("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const user = useAuthStore.getState().user;
    console.log("Logged-in user data from Zustand:", user);
    if (user) setUser(user);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await getProducts();
        console.log("Products from backend:", res.products);
        const sortedProducts = sortProductsByPriority(res.products || []);
        setProducts(sortedProducts);
      } catch (error: any) {
        console.log("FAILED", error.message || error);
        setProducts([]);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await getServices();
        // console.log('Services from backend:', res);
        const firstFour = (res.services || []).slice(0, 4);
        setBookServiceItems(firstFour);
      } catch (error: any) {
        console.log('FAILED to fetch services:', error.message || error);
        setBookServiceItems([]);
      }
    };
    fetchServices();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (bookServiceItems.length === 0) return;
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % bookServiceItems.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [bookServiceItems]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        products
          .map((product) => product?.category)
          .filter((category): category is string => Boolean(category && String(category).trim()))
      )
    );

    return ['All', ...uniqueCategories];
  }, [products]);

  useEffect(() => {
    if (selectedCategory !== 'All' && !categories.includes(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [categories, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const scopedProducts = selectedCategory === 'All'
      ? products
      : products.filter((product) => product?.category === selectedCategory);

    return sortProductsByPriority(scopedProducts);
  }, [products, selectedCategory]);

  const isProductAvailable = (product: any) => {
    if (!product) return false;
    return product.availability === true || product.availability === 'true' || product.availability === 1;
  };

  const getDiscountedPrice = (product: any) => {
    const price = Number(product?.price);
    const discountValue = Number(product?.discount_value);

    if (!Number.isFinite(price)) return 0;
    if (!hasProductDiscount(product)) return price;

    if (product.discount_type === 'percentage') {
      return Math.max(0, price - (price * discountValue / 100));
    }

    return Math.max(0, price - discountValue);
  };

  const getDiscountLabel = (product: any) => {
    if (!hasProductDiscount(product)) return 'No sale';

    const discountValue = Number(product?.discount_value);
    if (product.discount_type === 'percentage') {
      return `${discountValue}% OFF`;
    }

    return `₱ ${discountValue.toLocaleString()} OFF`;
  };

  const formatPrice = (value: any) => {
    const numericValue = Number(value);

    if (Number.isNaN(numericValue)) {
      return '₱ 0';
    }

    return `₱ ${numericValue.toLocaleString()}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      >
        <View style={styles.heroSection}>
          <Image source={header} style={styles.backgroundImage} />
          <View style={styles.heroOverlay}>
            <Text style={styles.greeting}>Hello, {user?.firstname || "Guest"}!</Text>
            <Text style={styles.subGreeting}>Your roads buddy's ready.</Text>
          </View>
        </View>
        <View style={styles.supercontainer}>
          <TouchableOpacity style={styles.alertBanner} onPress={() => navigation.navigate("CustomerLocation")}>
            <Image source={pinloc} style={{ width: 20, height: 20,}} />
            <Text style={styles.alertText}>Stranded? We'll send help to your location.</Text>
          </TouchableOpacity>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <TouchableOpacity style={styles.booktouchable} onPress={() => navigation.navigate("CustomerService")}>
                <Text style={styles.sectionTitle}>Book Service</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              ref={flatListRef}
              data={bookServiceItems}
              keyExtractor={(item) => String(item.service_id)}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              getItemLayout={(_, index) => ({
                length: 275,
                offset: 275 * index,
                index,
              })}
              ListEmptyComponent={() => (
                <View style={{ justifyContent: 'center', alignItems: 'center', width: 275 }}>
                  <Text style={{ color: '#777', fontSize: 14 }}>No available services</Text>
                </View>
              )}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.serviceCard}
                  onPress={() => navigation.navigate("CustomerService")}
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: `${BASE_URL}${item.image_url}` }}
                      style={styles.serviceImage}
                    />
                  ) : (
                    <View style={[styles.serviceImage, { backgroundColor: '#e6e6e6', justifyContent: 'center', alignItems: 'center' }]}>
                      <Text style={{ color: '#777', fontWeight: '600' }}>{item.name}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Products</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;

                return (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.filterChip,
                      isActive && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      isActive && styles.filterChipTextActive,
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No products found</Text>
              </View>
            ) : (
              <View style={styles.productGrid}>
                {filteredProducts.map((item, index) => {
                  const available = isProductAvailable(item);
                  const isRightColumn = index % 2 === 1;

                  return (
                    <TouchableOpacity
                      key={String(item.product_id ?? `${item.productname}-${index}`)}
                      style={[
                        styles.productCard,
                        isRightColumn && styles.productCardRight,
                        !available && styles.productCardUnavailable,
                      ]}
                      onPress={() => {
                        setSelectedProduct(item);
                        setModalVisible(true);
                      }}
                    >
                      <View style={styles.productImageContainer}>
                        {item.image_url ? (
                          <Image
                            source={{ uri: `${BASE_URL}${item.image_url}` }}
                            style={styles.productImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.productImagePlaceholder}>
                            <Text style={styles.productImagePlaceholderText}>
                              {item.productname?.charAt(0)?.toUpperCase() || 'P'}
                            </Text>
                          </View>
                        )}

                        <View style={[
                          styles.availabilityBadge,
                          available ? styles.availabilityBadgeAvailable : styles.availabilityBadgeUnavailable,
                        ]}>
                          <Text style={styles.availabilityBadgeText}>
                            {available ? 'Available' : 'Out of Stock'}
                          </Text>
                        </View>

                        <View style={styles.quantityStrip}>
                          <Text style={styles.quantityStripText}>
                            Qty: {item.quantity ?? 0}
                          </Text>
                        </View>

                        {hasProductDiscount(item) ? (
                          <View style={styles.discountBadge}>
                            <Text style={styles.discountBadgeText}>{getDiscountLabel(item)}</Text>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.productInfo}>
                        <Text style={styles.productName} numberOfLines={2} ellipsizeMode="tail">
                          {item.productname}
                        </Text>
                        <Text style={styles.productDescription} numberOfLines={1} ellipsizeMode="tail">
                          {item.description || 'No description available'}
                        </Text>
                        {hasProductDiscount(item) ? (
                          <View style={styles.priceBlock}>
                            <Text style={styles.productPriceDiscounted}>
                              {formatPrice(getDiscountedPrice(item))}
                            </Text>
                            <Text style={styles.productPriceOriginal}>
                              {formatPrice(item.price)}
                            </Text>
                          </View>
                        ) : (
                          <Text style={styles.productPrice}>
                            {formatPrice(item.price)}
                          </Text>
                        )}
                        <View style={styles.categoryTag}>
                          <Text style={styles.categoryTagText} numberOfLines={1}>
                            {item.category || 'Uncategorized'}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </View>  
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ alignItems: 'center', paddingVertical: 8 }} style={{ width: '100%' }}>
              <View style={styles.modalImageWrap}>
                {selectedProduct?.image_url ? (
                  <TouchableOpacity onPress={() => setFullscreenVisible(true)} activeOpacity={0.9}>
                    <Image
                      source={{ uri: `${BASE_URL}${selectedProduct.image_url}` }}
                      style={styles.modalProductImage}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.modalProductPlaceholder}>
                    <Text style={styles.modalPlaceholderText}>
                      {selectedProduct?.productname?.charAt(0) || 'P'}
                    </Text>
                  </View>
                )}

                {hasProductDiscount(selectedProduct) ? (
                  <View style={styles.modalDiscountTag}>
                    <Text style={styles.modalDiscountTagText}>{getDiscountLabel(selectedProduct)}</Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.modalTitle}>{selectedProduct?.productname}</Text>

              <Text style={styles.modalField}><Text style={styles.modalLabel}>Description: </Text>{selectedProduct?.description}</Text>
              {hasProductDiscount(selectedProduct) ? (
                <>
                  <Text style={styles.modalField}><Text style={styles.modalLabel}>Sale Price: </Text>{formatPrice(getDiscountedPrice(selectedProduct))}</Text>
                  <Text style={styles.modalField}><Text style={styles.modalLabel}>Original Price: </Text><Text style={styles.modalOriginalPrice}>{formatPrice(selectedProduct?.price)}</Text></Text>
                  <Text style={styles.modalField}><Text style={styles.modalLabel}>Discount: </Text>{getDiscountLabel(selectedProduct)}</Text>
                </>
              ) : (
                <Text style={styles.modalField}><Text style={styles.modalLabel}>Price: </Text>{formatPrice(selectedProduct?.price)}</Text>
              )}
              <Text style={styles.modalField}><Text style={styles.modalLabel}>Quantity: </Text>{selectedProduct?.quantity}</Text>
              <Text style={styles.modalField}><Text style={styles.modalLabel}>Availability: </Text>{isProductAvailable(selectedProduct) ? "Available" : "Out of Stock"}</Text>
              <Text style={styles.modalField}><Text style={styles.modalLabel}>Category: </Text>{selectedProduct?.category}</Text>

              <TouchableOpacity
                style={styles.okButton}
                onPress={() => {
                  setModalVisible(false);
                  setSelectedProduct(null);
                }}
              >
                <Text style={styles.okButtonText}>OK</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={fullscreenVisible}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setFullscreenVisible(false)}
      >
        <View style={styles.fullscreenContainer}>
          <TouchableOpacity style={{ flex: 1, width: '100%' }} onPress={() => setFullscreenVisible(false)} activeOpacity={1}>
            <Image
              source={{ uri: `${BASE_URL}${selectedProduct?.image_url}` }}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    flexGrow: 1,
  },
  supercontainer: {
    backgroundColor: '#f9fafb',
    borderTopLeftRadius:  14,
    borderTopRightRadius: 14,
    marginTop: -25,
  },
  heroSection: {
    width: "100%",
    height: 200,
    marginBottom: 16,
    position: "relative",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  heroOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "rgba(251, 146, 60, 0.3)",
    marginBottom: 30,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    fontWeight: "400",
    color: "#fff",
  },
  alertBanner: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 3,
    marginTop: -20,
  },
  alertIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: "#fb923c",
    marginLeft: 12,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e3a8a",
  },
  filterRow: {
    paddingBottom: 14,
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#fb923c',
    borderColor: '#fb923c',
  },
  filterChipText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  chevron: {
    fontSize: 24,
    color: "#1e3a8a",
  },
  booktouchable: {
    width: '100%',
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  carouselContent: {
    paddingRight: 16,
    width: 300,
  },
  serviceCard: {
    width: 275,
    height: 140,
    marginRight: 12,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  serviceImage: {
    width: "100%",
    height: "100%",
  },
  emptyState: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyStateText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Inter',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  productCard: {
    width: '48%',
    marginBottom: 14,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  productCardRight: {
    marginLeft: 0,
  },
  productCardUnavailable: {
    opacity: 0.92,
  },
  productImageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
    backgroundColor: '#f3f4f6',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productImagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
  },
  productImagePlaceholderText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#9ca3af',
    fontFamily: 'Inter',
  },
  availabilityBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  availabilityBadgeAvailable: {
    backgroundColor: '#16a34a',
  },
  availabilityBadgeUnavailable: {
    backgroundColor: '#dc2626',
  },
  availabilityBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Inter',
  },
  quantityStrip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.82)',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  quantityStripText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#dc2626',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discountBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Inter',
  },
  productInfo: {
    padding: 10,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 18,
    fontFamily: 'Inter',
  },
  productDescription: {
    marginTop: 4,
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
    fontFamily: 'Inter',
  },
  productPrice: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '800',
    color: '#fb923c',
    fontFamily: 'Inter',
  },
  priceBlock: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  productPriceDiscounted: {
    fontSize: 15,
    fontWeight: '800',
    color: '#16a34a',
    fontFamily: 'Inter',
  },
  productPriceOriginal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    textDecorationLine: 'line-through',
    fontFamily: 'Inter',
  },
  categoryTag: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#fff7ed',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#c2410c',
    fontFamily: 'Inter',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '92%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    alignItems: 'center',
  },
  modalProductImage: {
    width: 140,
    height: 140,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  modalImageWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  modalProductPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalPlaceholderText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#9ca3af',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDiscountTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#dc2626',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    zIndex: 2,
  },
  modalDiscountTagText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'Inter',
    letterSpacing: 0.3,
  },
  modalField: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
    textAlign: 'center',
  },
  modalOriginalPrice: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  modalLabel: {
    fontWeight: '600',
    color: '#1e3a8a',
  },
  okButton: {
    marginTop: 12,
    backgroundColor: '#fb923c',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  okButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
  },
});