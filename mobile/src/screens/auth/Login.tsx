import React from 'react'
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp} from '@react-navigation/native-stack';


//OtherImports

const Login = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  
  return (
    <View className='flex-1 justify-center items-center bg-gray-100 p-4'>
      <Text className='text-2xl font-bold text-gray-800 mb-6'>Login</Text>

      {/* KUNWARE LANG TO HAHAHAHA */}
      <View className="flex-row justify-between w-full mb-4">
        <TouchableOpacity 
          className="bg-blue-500 p-4 rounded-xl items-center flex-1 mr-2 active:opacity-80"
          onPress={() => {
            navigation.reset({
              index: 0,
              routes: [{ name: "CustomerTab" }],
            });
          }}
        >
          <Text className="text-white text-lg font-bold text-center">Customer Login</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-blue-500 p-4 rounded-xl items-center flex-1 ml-2 active:opacity-80"
          onPress={() => {
            navigation.reset({
              index: 0,
              routes: [{ name: "MechanicTab" }],
            });
          }}
        >
          <Text className="text-white text-lg font-bold text-center">Mechanic Login</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        className="bg-blue-500 p-4 rounded-xl items-center w-full mb-2 active:opacity-80"
        onPress={()=> navigation.navigate('Registration')}
      >
        <Text className="text-white text-lg font-bold text-center">Register</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        className="bg-blue-500 p-4 rounded-xl items-center w-full active:opacity-80"
        onPress={()=> navigation.navigate('ForgotPassword')}
      >
        <Text className="text-white text-lg font-bold text-center">Forgot Password</Text>
      </TouchableOpacity>
  </View>
  )

}

export default Login

const styles = StyleSheet.create({})