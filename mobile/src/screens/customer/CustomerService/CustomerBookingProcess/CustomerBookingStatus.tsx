import { StyleSheet, Text, TouchableOpacity, View, BackHandler } from 'react-native';
import React, { useCallback } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../../../../navigation/navigation.type';
import StepIndicator from '../../../component/StepIndicator';

const CustomerBookingStatus = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();


  //para pag nag back si user gamit ang back button ng navigator bar, sa home pa din babalik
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

  return (
    <View style={styles.container}>
      <Text>Payment Successful</Text>
      <StepIndicator currentStep={3} />

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.reset({
            index: 0,
            routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
          })
        }
      >
        <Text style={styles.buttonText}>Confirm</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CustomerBookingStatus;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: {
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});