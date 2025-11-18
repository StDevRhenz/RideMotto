// task: all users must finish histry

// get all appointment
// rebook => redirect to service page base on the user preference
// create a modal that shows all information of the clicked appointment ID (TouchableOpacity dapat pag clinick is lalabas info)
// data Response import { IGetAppointmentUserResponse } from '../../types/serviceInterface'

import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { IGetAppointmentUserResponse } from '../../types/serviceInterface'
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
      status: 'Upcoming'
    }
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
              onPress={() => {
                if (activity.status === 'Upcoming') {
                  navigation.navigate('CustomerCheckingStatus');
                } else {
                  handleSevice();
                }
              }}
            >
              <Text
                style={[
                  styles.rebookText,
                  activity.status === 'Upcoming' && styles.statusRed
                ]}
              >
                {activity.status} →
              </Text>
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
    marginTop: 8,
  },
  rebookText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#06b6d4', // blue for "Rebook"
  },
  statusRed: {
    color: '#ef4444', // red for "Upcoming"
    fontWeight: '700',
  },
});