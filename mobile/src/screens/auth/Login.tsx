import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

//For Screen Navigation (Important)
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

const Login = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Login</Text>

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.button, styles.buttonLeft]}
            activeOpacity={0.8}
            onPress={() => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'CustomerTab' }],
              });
            }}
          >
            <Text style={styles.buttonText}>Customer Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonRight]}
            activeOpacity={0.8}
            onPress={() => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'MechanicTab' }],
              });
            }}
          >
            <Text style={styles.buttonText}>Mechanic Login</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, styles.fullWidth]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Registration')}
        >
          <Text style={styles.buttonText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.fullWidth]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text style={styles.buttonText}>Forgot Password</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
  },
  innerContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 10,
  },
  button: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
  },
  buttonLeft: {
    marginRight: 5,
  },
  buttonRight: {
    marginLeft: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  fullWidth: {
    flex: 0,
    alignSelf: 'stretch',
    marginTop: 8,
  },
});
