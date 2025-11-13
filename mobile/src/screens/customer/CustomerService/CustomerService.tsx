//Frontpage ng Book Service #1

import { StyleSheet, Text, TouchableOpacity, Image, View, ScrollView, FlatList } from 'react-native';
import React, { useEffect, useState,  } from 'react';


// For Screen Navigation (Important)
import { RootStackParams } from '../../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
// import service1 from '../../../../assets/images/service1.png';
// import service2 from '../../../../assets/images/service2.png';
// import service3 from '../../../../assets/images/service3.png';
// import service4 from '../../../../assets/images/service4.png'; 
// import service5 from '../../../../assets/images/service5.png';
// import service6 from '../../../../assets/images/service6.png';
import BackButton from "../../../../assets/icons/backButton.svg";


const CustomerService = () => {
  //magagamit mo to to take and give parameters to other screen
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  // Temporarily remove local service images while connecting to Supabase.
  // const services = [
  //   { id: '1', image: service1 },
  //   { id: '2', image: service2 },
  //   { id: '3', image: service3 },
  //   { id: '4', image: service4 },
  //   { id: '5', image: service5 },
  //   { id: '6', image: service6 },
  // ];
  const services: { id: string; image?: any }[] = [];

  const goBack = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
    });
  };
  
  const renderItem = ({ item }: { item: { id: string; image?: any } }) => (
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CustomerBooking')}>
        {/* Image removed while using Supabase; when ready, use: <Image source={item.image} style={styles.cardImage} /> */}
      </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <BackButton width={40} height={30} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={services}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, width: '100%' }}
      />
    </SafeAreaView>
  )
}

export default CustomerService

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 70, // compact height
    padding: 12,
  
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 24, // balances the back icon space
  },
  card: {
    // flex: 1,                    // remove flex:1 here
    width: '100%',                // make card stretch so child image can be 100%
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  backbuttonbackground: {
    backgroundColor: '#2F398A',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: 40,
  },
    // Back Button
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    backgroundColor: "#fff",
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 100,
  },
});