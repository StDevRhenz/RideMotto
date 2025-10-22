import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const Passcode = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style = {styles.container}  >
        <View>
            <Text>Passcode Field</Text>
        </View>
    </SafeAreaView>
  )
}

export default Passcode


const styles = StyleSheet.create({
    container: {
        flex:1,
        backgroundColor: '#1E3A8A',
    }
})