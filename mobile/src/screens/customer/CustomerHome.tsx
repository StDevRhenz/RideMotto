import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList, Dimensions, Modal, RefreshControl } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';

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

  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const sortProductsByAvailability = (productsList: any[]) => {
    if (!productsList || productsList.length === 0) return [];
    return productsList.sort((a, b) => {
      if (!a || !b) return 0;
      const aAvailable = a.availability === true || a.availability === 'true' || a.availability === 1;
      const bAvailable = b.availability === true || b.availability === 'true' || b.availability === 1;
      return bAvailable ? 1 : -1;
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      const user = useAuthStore.getState().user;
      if (!user) throw new Error("User not found");

      const productRes = await getProducts();
      const sortedProducts = sortProductsByAvailability(productRes.products || []);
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
        const sortedProducts = sortProductsByAvailability(res.products || []);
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

  const isProductAvailable = (product: any) => {
    if (!product) return false;
    return product.availability === true || product.availability === 'true' || product.availability === 1;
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
            <FlatList
              data={products}
              keyExtractor={(item) => String(item.product_id)}
              numColumns={2}
              contentContainerStyle={styles.gridContainer}
              scrollEnabled={false}
              columnWrapperStyle={{ justifyContent: 'space-between' }}
              ListHeaderComponent={
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Products</Text>
                </View>
              }
              stickyHeaderIndices={[0]}
              ListEmptyComponent={() => (
                <View style={{ alignItems: 'center', marginTop: 20 }}>
                  <Text style={{ color: '#777', fontSize: 14 }}>No available products</Text>
                </View>
              )}
              renderItem={({ item }) => {
                const available = isProductAvailable(item);
                return (
                  <TouchableOpacity
                    style={[
                      styles.gridItem,
                      !available && styles.gridItemUnavailable
                    ]}
                    onPress={() => {
                      setSelectedProduct(item);
                      setModalVisible(true);
                    }}
                    // comment ko muna baka kailanganin
                    // disabled={!available}
                  >
                    {item.image_url ? (
                      <Image
                        source={{ uri: `${BASE_URL}${item.image_url}` }} 
                        style={[
                          styles.productImage,
                          !available && styles.productImageUnavailable
                        ]}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[
                        styles.productImage,
                        { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
                        !available && styles.productImageUnavailable
                      ]}>
                        <Text style={{ color: '#666', fontSize: 12, textAlign: 'center' }}>{item.name}</Text>
                      </View>
                    )}
                    <Text style={[
                      styles.productName,
                      !available && styles.productNameUnavailable
                    ]}>
                      {item.productname}
                    </Text>
                    <Text style={[
                      styles.productPrice,
                      !available && styles.productPriceUnavailable
                    ]}>
                      {item.quantity}
                    </Text>
                    {!available && (
                      <View style={styles.unavailableBadge}>
                        <Text style={styles.unavailableText}>Out of Stock</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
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
            {selectedProduct?.image_url ? (
              <Image
                source={{ uri: `${BASE_URL}${selectedProduct.image_url}` }}
                style={styles.modalProductImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.modalProductPlaceholder}>
                <Text style={styles.modalPlaceholderText}>
                  {selectedProduct?.name?.charAt(0) || 'P'}
                </Text>
              </View>
            )}

            <Text style={styles.modalTitle}>{selectedProduct?.name}</Text>

            <Text style={styles.modalField}><Text style={styles.modalLabel}>Description: </Text>{selectedProduct?.description}</Text>
            <Text style={styles.modalField}><Text style={styles.modalLabel}>Price: </Text>{selectedProduct?.price}</Text>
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
          </View>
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
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  gridItemUnavailable: {
    opacity: 0.6,
    backgroundColor: '#f3f4f6',
  },
  productImage: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'cover',
  },
  productImageUnavailable: {
    opacity: 0.7,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  productNameUnavailable: {
    color: '#9ca3af',
  },
  productPrice: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fb923c',
  },
  productPriceUnavailable: {
    color: '#d1d5db',
  },
  unavailableBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  unavailableText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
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
    marginBottom: 12,
    resizeMode: 'cover',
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
  modalField: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
    textAlign: 'center',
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
});