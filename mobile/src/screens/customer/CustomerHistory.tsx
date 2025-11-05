import { StyleSheet, Text, View } from 'react-native';
import React from 'react';


// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerHistory = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Customer History</Text>
    </SafeAreaView>
  );
};

export default CustomerHistory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 25, //import for other screens pala
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
});
