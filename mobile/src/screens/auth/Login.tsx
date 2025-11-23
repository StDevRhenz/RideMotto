import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../hooks/useAuth';
import Loading from '../component/loadingScreen';
import { BASE_URL } from '@env';
import { ILoginRequest } from '../../types/authInterface';
import { loginRequest } from '../../services/authService';
import { saveUserSession } from '../../utils/authStorage';
import { useAuthStore } from '../../store/useAuthStore';

const Login = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const setUser = useAuthStore(state => state.setUser);

  const handleLogin = async () => {
    if (loading) return; //para hindi daw mag double submit
    setErrorMsg('');
    setLoading(true);
    console.log(BASE_URL);
    
    // const fakeaccountmuna = {
    //   user_id: "1",
    //   username: "Rhenz Mapagmahal",
    //   role: "customer",
    //   token: "123",
    // };
    // setUser(fakeaccountmuna);
    // navigation.navigate('CustomerTabs');

    try {
      const payload: ILoginRequest = { email, password };
      const res = await loginRequest(payload);

      if (res.user?.token) {
        const convertToString = {...res.user, user_id: res.user.user_id?.toString()};
        setUser(convertToString);
        await saveUserSession(convertToString)
        // navigation.navigate('CustomerTabs');
        navigation.reset({
          index: 0,
          routes: [
            {
              name: res.user.role === 'mechanic'
                ? 'MechanicTab'
                : 'CustomerTabs',
            },
          ],
        });
        return true;
      } else if (res.message) {
        setErrorMsg(res.message);
      } else {
        setErrorMsg('Login failed.');
      }
    } catch (error: any) {
      let msg = 'Check your internet connection.';
      setErrorMsg(msg);
    }finally {
      setLoading(false);
    }
    return false;
  };

  return (
    <>
      <Loading visible={loading} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            {/* App header (logo/title area) */}
            <View style={styles.header}>
              <Text style={styles.appName}>RideMotto</Text>
              <Text style={styles.subtitle}>Your journey, our mission</Text>
            </View>

            {/* White box containing the login form */}
            <View style={styles.card}>
              <Text style={styles.title}>Welcome Back</Text>

              {/* Email input field */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>EMAIL</Text>
                <View style={styles.inputWrapper}>
                  {/* <Text style={styles.icon}>✉</Text> */}
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor="#9CA3AF"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Password input field */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>PASSWORD</Text>
                <View style={styles.inputWrapper}>
                  {/* <Text style={styles.icon}>🔒</Text> */}
                  <TextInput
                    style={styles.input}
                    placeholder="•••••••"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  {/* Button to show/hide password */}
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    <Text style={styles.eyeIcon}>{showPassword ? '👁' : '👁‍🗨'}</Text>
                  </TouchableOpacity>
                </View>
                {/* Error message below password */}
                {!!errorMsg && (
                  <Text style={styles.errorMsg}>{errorMsg}</Text>
                )}
              </View>

              {/* Forgot password button */}
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('ForgotPassword', {
                    isChangePassword: false,
                    currentEmail: '',
                  })
                }
                disabled={loading}
              >
                <Text style={styles.forgotPassword}>Forgot Password?</Text>
              </TouchableOpacity>

              {/* Sign in button */}
              <TouchableOpacity
                style={[styles.signInButton, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                // onPress={() => {
                //   console.log(BASE_URL);
                //   navigation.navigate('CustomerTab');
                // }}
                
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.signInButtonText}>Sign In</Text>
              </TouchableOpacity>

              {/* Small text before create account */}
              <View style={styles.dividerContainer}>
                <Text style={styles.dividerText}>NEW HERE?</Text>
              </View>

              {/* Go to create account page */}
              <TouchableOpacity
                style={styles.createAccountButton}
                onPress={() => navigation.navigate('Registration')}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.createAccountText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2F3180',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#E5E7EB',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F3180',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    color: '#6B7280',
  },
  eyeIcon: {
    fontSize: 16,
    color: '#6B7280',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    paddingVertical: 0,
  },
  forgotPassword: {
    fontSize: 13,
    color: '#EA580C',
    fontWeight: '500',
    textAlign: 'right',
    marginBottom: 20,
  },
  signInButton: {
    backgroundColor: '#EA580C',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  signInButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  dividerContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  createAccountButton: {
    borderWidth: 1,
    borderColor: '#2F3180',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  createAccountText: {
    color: '#2F3180',
    fontSize: 14,
    fontWeight: '700',
  },
  errorMsg: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
});
