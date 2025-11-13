import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
const CustomerHistory = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  const handleSevice = () => {
    navigation.dispatch(
      CommonActions.navigate({
        name: 'Home',
        params: {
          screen: 'CustomerService',
        },
      })
    );
  }

  const activities = [
    {
      id: 1,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 2,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 3,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 4,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 5,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 6,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 7,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 8,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 9,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
    {
      id: 10,
      title: 'Scooter Promo',
      date: '25 Dec 2024',
      amount: 'P800',
      status: 'Rebook'
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.header}>History Activities</Text>
        
        {activities.map((activity) => (
          <View key={activity.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>{activity.title}</Text>
                <Text style={styles.cardDate}>{activity.date}</Text>
              </View>
              <Text style={styles.cardAmount}>{activity.amount}</Text>
            </View>
            
            <TouchableOpacity 
            style={styles.rebookButton}
            onPress={handleSevice}
            >
              <Text style={styles.rebookText}>{activity.status} →</Text>
            </TouchableOpacity>
          </View>
        ))}
        <Text style={styles.footer}></Text>
      </ScrollView>
      
    </SafeAreaView>
  );
};

export default CustomerHistory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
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
  footer: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312e81',
    marginBottom: 5,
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
    fontSize: 15,
    fontWeight: '600',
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
    marginTop: 2,
  },
  rebookText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4',
  },
});