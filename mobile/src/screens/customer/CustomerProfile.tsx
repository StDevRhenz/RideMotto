import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'

import React from 'react'

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';


const CustomerProfile = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  return (
    <View className='flex-1 justify-center items-center'>
      <Text className='text-2xl font-bold text-gray-800'>Customer Profile</Text>
    <TouchableOpacity 
      className='bg-red-100 py-4 px-8 rounded'
      onPress={() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      }}
    >
      <Text className='text-red-800 font-semibold text-center'>Logout</Text>
    </TouchableOpacity>
    </View>
  )
}

export default CustomerProfile

const styles = StyleSheet.create({})