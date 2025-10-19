import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import React from 'react';

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const Registration = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Registration</Text>

      <TouchableOpacity
        style={[styles.button, styles.marginBottom, styles.fullWidth]}
        activeOpacity={0.8}
        accessibilityLabel="Go to Login"
        accessibilityRole="button"
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.fullWidth]}
        activeOpacity={0.8}
        accessibilityLabel="Go to Forgot Password"
        accessibilityRole="button"
        onPress={() => navigation.navigate('ForgotPassword')}
      >
        <Text style={styles.buttonText}>Forgot Password</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Registration;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  marginBottom: {
    marginBottom: 24,
  },
  fullWidth: {
    alignSelf: 'stretch',
    marginTop: 8,
  },
});
