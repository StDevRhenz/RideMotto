import { StyleSheet, Text, TouchableOpacity, View, BackHandler } from 'react-native';
import React, { useCallback } from 'react';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerBookingStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'CustomerBookingStatus'>>();

  // `services` is now Service[] per updated nav type
  const { paymentMethod, services } = route.params;

  const isMultiple = services.length > 1;

  const totalPrice = services.reduce((sum, s) => {
    const p = typeof s.price === 'string' ? parseFloat(s.price) : (s.price ?? 0);
    return sum + (isNaN(p) ? 0 : p);
  }, 0);

  const formattedPrice = totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 });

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
    <SafeAreaView style={styles.container}>

      {/* Cash Message */}
      {paymentMethod === "Cash" && (
        <View style={styles.messageContainer}>
          <Text style={styles.titleText}>Pending Confirmation!</Text>
          <Text style={styles.bodyText}>
            Our staff is currently verifying your schedule. Approval will come soon. For any instances of rejection you may reschedule.
          </Text>
          <Text style={styles.bodyText}>
            Your service request will be reviewed. You can check the status of your schedule in your history. Please prepare the exact amount of{' '}
            <Text style={styles.priceHighlight}>₱{formattedPrice}</Text>
            {isMultiple ? ` (${services.length} services)` : ''}{' '}
            for cash payment upon your arrival at our branch.
          </Text>
        </View>
      )}

      {/* GCash Message */}
      {paymentMethod === "Gcash" && (
        <View style={styles.messageContainer}>
          <Text style={styles.titleText}>Pending Payment!</Text>
          <Text style={styles.bodyText}>
            We are verifying your payment of{' '}
            <Text style={styles.priceHighlight}>₱{formattedPrice}</Text>
            {isMultiple ? ` (${services.length} services)` : ''}.{' '}
            Please wait while we confirm it.
          </Text>
          <Text style={styles.bodyText}>
            Your service request has been received. You can check its status in your history.
          </Text>
        </View>
      )}

      {/* Sticky Bottom */}
      <View style={styles.stickyBottom}>
        <View style={styles.progressBar}>
          <View style={styles.progressFilled} />
          <View style={styles.progressFilled} />
          <View style={styles.progressFilled} />
        </View>
        <TouchableOpacity style={styles.button} onPress={goHome}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomerBookingStatus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  messageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 100,
    gap: 20,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2F398A',
    textAlign: 'center',
  },
  bodyText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F398A',
    textAlign: 'center',
    lineHeight: 22,
  },
  priceHighlight: {
    fontWeight: '800',
    color: '#2F398A',
  },
  stickyBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressFilled: {
    flex: 1,
    height: 6,
    backgroundColor: '#2F398A',
    borderRadius: 3,
  },
  button: {
    backgroundColor: '#2F398A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});