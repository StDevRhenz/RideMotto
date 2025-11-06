import { StyleSheet, Text, Image, View } from 'react-native';
import React from 'react';
import Logo from '../../../assets/logo/logo.svg';

const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <Logo width={150} height={150} />
      <Text style={styles.text}>RIDEMOTTO</Text>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2F388A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
