import { StyleSheet, Text, TouchableOpacity, Image, ScrollView, View, FlatList, Dimensions, Modal } from 'react-native';
import React from 'react'

// For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';


const CustomerViewSchedule = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  return (
    <View>
      <Text>CustomerViewSchedule</Text>
    </View>
  )
}

export default CustomerViewSchedule