import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  BackHandler,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import { forgotPasswordRequest } from '../../services/authService';
import { IforgotPasswordRequest } from '../../types/authInterface';

const ForgotPassword = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'ForgotPassword'>>();

  const { isChangePassword = false, currentEmail = '' } = route.params || {};
  const [email, setEmail] = useState(currentEmail);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  

const handleSendOTP = async () => {
  setErrorMsg('');
  setLoading(true);

  const payload: IforgotPasswordRequest = { email };

  try {
    await forgotPasswordRequest(payload);
    navigation.navigate('Otp', { email });
  } catch (error: any) {
    let msg = 'Check your internet connection.';

    if (error && typeof error.message === 'string') {
      try {
        const parsed = JSON.parse(error.message);
        if (parsed && (parsed.message || parsed.error)) {
          msg = parsed.message || parsed.error;
        } else {
          msg = error.message;
        }
      } catch {
        msg = error.message;
      }
    }

    setErrorMsg(msg);
  } finally {
    setLoading(false);
  }
};

  // useFocusEffect(
  //   useCallback(() => {
  //     const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
  //       navigation.reset({
  //         index: 0,
  //         routes: [{ name: 'CustomerTabs', params: { screen: 'Home' } }],
  //       });
  //       return true;
  //     });

  //     return () => backHandler.remove();
  //   }, [navigation])
  // );





  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              Enter your email to get a verification code
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputWrapper}>
                <Text style={styles.icon}>✉</Text>
                <TextInput
                  style={styles.input}
                  placeholder={isChangePassword ? "Enter your current email" : "you@email.com"}
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setErrorMsg(''); // clear previous error while typing
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                />
              </View>
              {!!errorMsg && <Text style={styles.errorMsg}>{errorMsg}</Text>}
            </View>

            <TouchableOpacity
              style={[styles.sendButton, loading && styles.buttonDisabled]}
              onPress={handleSendOTP}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.sendButtonText}>Send OTP</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                if (isChangePassword) {
                  navigation.goBack(); 
                } else {
                  navigation.navigate('Login');
                }
              }}
              disabled={loading}
            >
              <Text style={styles.backToSignIn}>
                {isChangePassword ? "Go Back" : "Back to Sign In"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default ForgotPassword;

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
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 24,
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
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    paddingVertical: 0,
  },
  sendButton: {
    backgroundColor: '#EA580C',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  backToSignIn: {
    fontSize: 13,
    color: '#2F3180',
    fontWeight: '600',
    textAlign: 'center',
  },
  errorMsg: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
});
