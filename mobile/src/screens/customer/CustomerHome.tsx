import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList, Dimensions } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';

// For Screen Navigation (Important)
import { Animated } from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import pinloc from '../../../assets/images/pinloc.png';
import shock1 from '../../../assets/images/rcb1- shock.png';
import shock2 from '../../../assets/images/rcb -shock v2.png';
import shock3 from '../../../assets/images/rcb- dual shock.jpg';
import mirror1 from '../../../assets/images/streetking- sidemirror.jpg';
import mirror2 from '../../../assets/images/streetking - sidemirror 2.jpg';
import pipe2 from '../../../assets/images/jvtv3-pipe.jpg';
import pipe1 from '../../../assets/images/kenochi-pipe.jpeg';
import cvt3 from '../../../assets/images/jvt-cvt.jpg';
import cvt2 from '../../../assets/images/mutarru-cvt.jpg';
import cvt1 from '../../../assets/images/sunracing-cvt.jpg';
import service4 from '../../../assets/images/service4.png';
import service3 from '../../../assets/images/service3.png';
import service2 from '../../../assets/images/service2.png';
import service1 from '../../../assets/images/service1.png';
import header from '../../../assets/images/header.jpg';
import Rhenz from '../../../assets/images/rhenz.jpeg';
import { getUserSession } from "../../utils/authStorage";

const CustomerHome = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [user, setUser] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const session = await getUserSession();
      console.log("Logged-in user data:", session);
      setUser(session);
    };
    fetchUser();
  }, []);

  const bookServiceItems = [
    { id: "1", name: "CVT", image: service1 },
    { id: "2", name: "Promo 1", image: service2 },
    { id: "3", name: "Promo 2", image: service3 },
    { id: "4", name: "PCS", image: service4 },
  ]

  const products = [
    { id: "1", name: "Sun Racing CVT set", stock: "x99", image: cvt1 },
    { id: "2", name: "Mutarru CVT set", stock: "x99", image: cvt2 },
    { id: "3", name: "JVT CVT set", stock: "x99", image: cvt3 },
    { id: "4", name: "JVT Pipe v3", stock: "x99", image: pipe2 },
    { id: "5", name: "Kenochi Pipe", stock: "x99", image: pipe1 },
    { id: "6", name: "RCB Shock absorber v1", stock: "x99", image: shock1 },
    { id: "7", name: "RCB Shock absorber v2", stock: "x99", image: shock2 },
    { id: "8", name: "RCB Dual Shock absorber", stock: "x99", image: shock3 },
    { id: "9", name: "Streetking side mirror v1", stock: "x99", image: mirror1 },
    { id: "10", name: "Streetking side mirror v2", stock: "x99", image: mirror2 },
  ]
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % bookServiceItems.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      });
    }, 3000); // 3 seconds

    return () => clearInterval(interval);
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            getItemLayout={(_, index) => ({
              length: 275,
              offset: 275 * index,
              index,
            })}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.serviceCard} onPress={() => navigation.navigate("CustomerService")}>
                <Image source={item.image} style={styles.serviceImage} />
              </TouchableOpacity>
            )}
          />
        </View>

        {/* <View style={styles.section}>
                  <View>
                    <Text style={styles.sectionTitle}>Products</Text>
                  </View>       
                  <View style={styles.gridContainer}>
                  {products.map((item) => (
                    <View key={item.id} style={styles.gridItem}> 
                      <Image source={item.image} style={styles.productImage} />
                      <Text style={styles.productName}>{item.name}</Text>
                      <Text style={styles.productPrice}> {item.stock}</Text>
                    </View>
                  ))}
                </View>
        </View> */}

        <View style={styles.section}>
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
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
            renderItem={({ item }) => (
              <View style={styles.gridItem}>
                <Image source={item.image} style={styles.productImage} />
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productPrice}>{item.stock}</Text>
              </View>
            )}
          />
        </View>
      </View>  
      </ScrollView>
    </SafeAreaView>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    backgroundColor: '#f9fafb',
    // paddingBottom: 25, //import for other screens pala
  },
  scrollContent: {
    flexGrow: 1,
    // paddingVertical: 20, eto isa pa to dahilan bat may padding ka
    // paddingHorizontal: 16 eto dahilan bat ka nagkakaroon ng padding sa left and right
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
  productImage: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'cover',
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fb923c',
  },
});
