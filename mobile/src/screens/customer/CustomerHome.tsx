import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';


const CustomerHome = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <View className='flex-1 justify-center items-center'>
      <Text className='text-2xl font-bold text-gray-800'>Customer Home</Text>
      <TouchableOpacity
      onPress={()=>{
        navigation.navigate('CustomerLocation')
      }}>
        <Text>Find Me</Text>
      </TouchableOpacity>
    </View>
  )
}

export default CustomerHome

const styles = StyleSheet.create({})