import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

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
    { id: "1", name: "110ah Leisure Battery", price: "₱1000 x99", image: Rhenz },
    { id: "2", name: "DC Sports Replacement Air Filter Open Top", price: "₱1000 x99", image: Rhenz },
    { id: "3", name: "Oil Filter Premium", price: "₱500 x99", image: Rhenz },
    { id: "4", name: "Spark Plugs Set", price: "₱800 x99", image: Rhenz },
  ]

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

        <TouchableOpacity style={styles.alertBanner} onPress={() => navigation.navigate("CustomerLocation")}>
          <Text style={styles.alertIcon}>🚨</Text>
          <Text style={styles.alertText}>Stranded? We'll send help to your location.</Text>
        </TouchableOpacity>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Book Service</Text>
            <Text style={styles.chevron}>›</Text>
          </View>
          <FlatList
            data={bookServiceItems}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselContent}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.serviceCard} onPress={() => navigation.navigate("CustomerService")}>
                <Image source={item.image} style={styles.serviceImage} />
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Products</Text>
          <View style={styles.gridContainer}>
            {products.map((product, index) => (
              <View key={product.id || `product-${index}`} style={styles.gridItem}>
                <Image source={product.image} style={styles.productImage} />
                <Text style={styles.productName}>{`${index + 1}. ${product.name}`}</Text>
                <Text style={styles.productPrice}>{product.price}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 25, //import for other screens pala
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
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
  carouselContent: {
    paddingRight: 16,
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
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  gridItem: {
    width: "48%",
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    overflow: "hidden",
    padding: 8,
  },
  productImage: {
    width: "100%",
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
  },
  productName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 12,
    fontWeight: "500",
    color: "#fb923c",
  },
});
