import React, {useCallback} from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  BackHandler,
  ScrollView, // added
  SafeAreaView,
  Pressable,
} from "react-native";

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Logo from '../../../assets/icons/Logo.svg';
import { RouteProp, useRoute } from '@react-navigation/native';

const CustomerPending = () => {
  
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerCheckingStatus'>>();
  const { appointment } = route.params;

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
        });
        return true;
      });

      return () => backHandler.remove();
    }, [navigation])
  );

  const goHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
    });
  };

  return (
    <Pressable style={styles.pressable} onPress={goHome}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <Logo width={90} height={90} style={{ marginBottom: 16 }} />
          <Text style={styles.title}>Your Booking Is Being Processed</Text>
          <Text style={styles.subtitle}>
            We’ve processed your cancellation and notified your mechanic. Expect your ₱{appointment.service_price} refund to arrive within 3–5 business days.
          </Text>
        </View>
      </SafeAreaView>
    </Pressable>
  )
}

export default CustomerPending

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  pressable: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#2F398A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    lineHeight: 20,
  },
});