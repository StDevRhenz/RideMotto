import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';

const ForgotPassword = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <View className='flex-1 justify-center items-center'>
      <Text className='text-2xl font-bold text-gray-800'>Forgot Password</Text>
    
      <TouchableOpacity 
      className="bg-blue-500 p-4 rounded-xl items-center active:opacity-80"
      onPress={()=>{
        //para di na bumalik
        navigation.navigate('Login')
      }}>
        <Text className="text-white text-lg font-bold">Login instead</Text>
      </TouchableOpacity>

    </View>
  )
}

export default ForgotPassword

const styles = StyleSheet.create({
    
})