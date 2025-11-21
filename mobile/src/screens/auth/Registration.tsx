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
  ScrollView,
} from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IRegisterRequest } from '../../types/authInterface';
import { registerRequest } from '../../services/authService';
import { saveUserSession } from '../../utils/authStorage';
import { useAuthStore } from '../../store/useAuthStore';

const Registration = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  
  const [firstname, setFirstname] = useState(''); // stores user's name
  const [lastname, setLastname] = useState(''); // UI-only: stores user's last name
  const [email, setEmail] = useState(''); // stores user's email
  const [password, setPassword] = useState(''); // stores user's password
  const [showPassword, setShowPassword] = useState(false); // toggles show/hide password
    const [showPassword1, setShowPassword1] = useState(false); // toggles show/hide password
  const [confirmPassword, setConfirmPassword] = useState(''); // stores confirm password
  const [loading, setLoading] = useState(false); // shows loading spinner when submitting
  const [errorMsg, setErrorMsg] = useState(''); // backend error/message
  const setUser = useAuthStore(state => state.setUser);
  
  const handleRegistration = async () => {
    if (loading) return;
    setErrorMsg('');
    setLoading(true);

    try {
      const payload: IRegisterRequest = {firstname,lastname,email,password,confirmPassword,};
      const res = await registerRequest(payload);

      if (res.user) {
        const convertToString = { ...res.user, user_id: res.user.user_id?.toString() };
        setUser(convertToString);
        await saveUserSession(convertToString);
        console.log(`${res.user.token} and ${res.user.refreshToken}`);
        Alert.alert(
          'Success',
          res.message || 'Account created successfully!',
          [{ text: 'OK' }],
          { cancelable: false }
        );
      } else {
        setErrorMsg(res.message || 'Registration failed.');
      }
    } catch (error: any) {
      let msg = 'Registration failed. Please try again.';
      if (error && typeof error.message === 'string') {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed && parsed.message) msg = parsed.message;
        } catch {
          msg = error.message;
        }
      }

      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
    return false;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.title}>Get Started</Text>
            <Text style={styles.subtitle}>Join RideMotto today</Text>

            {/* Names on one line */}
            <View style={styles.inputGroup}>
              <View style={styles.nameRow}>
                <View style={[styles.nameCol, styles.nameColLeft]}>
                  <Text style={styles.label}>First Name</Text>
                  <View style={styles.inputRow}>
                    {/* <Text style={styles.icon}>👤</Text> */}
                    <TextInput
                      style={styles.input}
                      placeholder="First name"
                      placeholderTextColor="#9CA3AF"
                      value={firstname}
                      onChangeText={setFirstname}
                      editable={!loading}
                    />
                  </View>
                </View>
                <View style={[styles.nameCol, styles.nameColRight]}>
                  <Text style={styles.label}>Last Name</Text>
                  <View style={styles.inputRow}>
                    {/* <Text style={styles.icon}>👤</Text> */}
                    <TextInput
                      style={styles.input}
                      placeholder="Last name"
                      placeholderTextColor="#9CA3AF"
                      value={lastname}
                      onChangeText={setLastname}
                      editable={!loading}
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* Email input field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputRow}>
                {/* <Text style={styles.icon}>✉️</Text> */}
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
            <View style={styles.inputGroup}>
              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.inputRow}>
                {/* <Text style={styles.icon}>🔒</Text> */}
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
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
            </View>

            {/* Confirm Password input field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>CONFIRM PASSWORD</Text>
              <View style={styles.inputRow}>
                {/* <Text style={styles.icon}>🔒</Text> */}
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPassword1}
                  autoCapitalize="none"
                  editable={!loading}
                />
                {/* Button to show/hide password */}
                <TouchableOpacity
                  onPress={() => setShowPassword1(!showPassword1)}
                  disabled={loading}
                >
                  <Text style={styles.eyeIcon}>{showPassword1 ? '👁' : '👁‍🗨'}</Text>
                </TouchableOpacity>
              </View>
                {!!errorMsg && (
                  <Text style={styles.errorMsg}>{errorMsg}</Text>
                )}
            </View>

            {/* Create account button */}
            <TouchableOpacity
              style={[styles.createButton, loading && styles.buttonDisabled]}
              onPress={handleRegistration}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.createButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            {/* Go to Sign In screen */}
            <View style={styles.signInSection}>
              <Text style={styles.orText}>HAVE AN ACCOUNT?</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                disabled={loading}
                activeOpacity={0.8}
                style={styles.signInButton}
              >
                <Text style={styles.signInButtonText}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default Registration;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2F3180',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    paddingVertical: 0,
  },
  nameRow: {
    flexDirection: 'row',
  },
  nameCol: {
    flex: 1,
  },
  nameColLeft: {
    marginRight: 8,
  },
  nameColRight: {
    marginLeft: 8,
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
  requirementsBox: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  bullet: {
    marginRight: 8,
    color: '#1F2937',
    fontSize: 14,
  },
  requirementText: {
    fontSize: 12,
    color: '#374151',
  },
  createButton: {
    backgroundColor: '#EA580C',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  signInSection: {
    alignItems: 'center',
  },
  orText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
    marginBottom: 12,
    textAlign: 'center',
  },
  signInButton: {
    borderWidth: 1,
    borderColor: '#2F3180',
    borderRadius: 8,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  signInButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2F3180',
  },
  errorMsg: {
    color: '#DC2626',
    fontSize: 12,
    // marginTop: 10,
    marginLeft: 4,
    textAlign: 'left',
  },
});
