import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParams } from '../../navigation/navigation.type';
import { forgotPasswordRequest, verifyOTPRequest } from '../../services/authService';
import { IforgotPasswordRequest, IRegisterRequest, IverifyOTPRequest } from '../../types/authInterface';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';

// type Props = NativeStackScreenProps<RootStackParams, 'Otp'>;
const Otp = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  
  // route params
  const route = useRoute<RouteProp<RootStackParams, 'Otp'>>();
  const email = route.params?.email ?? '';
  const [code, setCode] = useState<string[]>(['', '', '', '']);

  const [loading, setLoading] = useState(false);

  const [resendTimer, setResendTimer] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const inputRefs = useRef<(TextInput | null)[]>([]);

  const [errorMsg, setErrorMsg] = useState('');


  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          Alert.alert(
            "Confirmation",
            "Are you sure you want to go back?",
            [
              {
                text: "No",
                onPress: () => {},
                style: "cancel"
              },
              {
                text: "Yes",
                onPress: () => {
                  if (navigation.canGoBack()) {
                    navigation.pop(2);
                  }
                }
              }
            ],
            { cancelable: true }
          );
          return true; // prevent default behavior
        }
      );

      return () => backHandler.remove();
    }, [navigation])
  );

  const handleCodeChange = (text: string, index: number) => {
    // only allow numbers
    const filtered = text.replace(/[^0-9]/g, '');

    if (filtered.length > 1) {
      text = filtered.charAt(0);
    } else {
      text = filtered;
    }

    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
    if (index === 3 && text) {
      inputRefs.current[index]?.blur();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
      }
    }
  };

const handleVerify = async () => {
  const entered = code.join('');

  const payload: IverifyOTPRequest = { email, otp: entered };
  setLoading(true);
  setErrorMsg('');

  try {
    const res = await verifyOTPRequest(payload);

    if (res.message !== 'OTP verified successfully') {
      setErrorMsg(res.message); 
      return;
    }

    navigation.replace('NewPassword', { email });

  } catch (error: any) {
    let msg = 'Check your internet connection.';

    if (error && typeof error.message === 'string') {
      try {
        const parsed = JSON.parse(error.message); 
        if (parsed?.message) {
          msg = parsed.message;
        } else if (parsed?.error) {
          msg = parsed.error;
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



  const handleResend = async () => {
    if (loading || resendTimer > 0) return;

    setLoading(true);
    const payload: IforgotPasswordRequest = { email };
    try {
      const res = await forgotPasswordRequest(payload);
      console.log(res);
      
      setResendTimer(40);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      timerRef.current = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      setLoading(false);
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to send verification code. Please try again.');
    }
  };

  return (
    // adjusts screen when keyboard appears
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.center}>
          <View style={styles.card}>
            {/* small icon at the top */}
            <View style={styles.iconWrap}>
              <View style={styles.iconCircle}>
                <Text style={styles.icon}>✉</Text>
              </View>
            </View>

            {/* title and instructions */}
            <Text style={styles.title}>Enter Verification Code</Text>
            <Text style={styles.sub}>
              We've sent a 4-digit code to{'\n'}
              <Text style={styles.emailText}>{email}</Text>
            </Text>

            {/* label above input boxes */}
            <Text style={styles.label}>VERIFICATION CODE</Text>

            {/* input boxes for each digit */}
            <View style={styles.inputsRow}>
              {code.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={(ref: TextInput | null) => {
                    inputRefs.current[i] = ref;
                  }}
                  value={digit}
                  onChangeText={(text) => handleCodeChange(text, i)}
                  onKeyPress={(e) => handleKeyPress(e, i)}
                  keyboardType="number-pad"
                  maxLength={1}
                  style={styles.codeInput}
                  editable={!loading}
                  selectTextOnFocus
                />
              ))}
            </View>

            {!!errorMsg && <Text style={styles.errorMsg}>{errorMsg}</Text>}

            {/* resend code link */}
            <TouchableOpacity
              style={styles.resendWrapper}
              onPress={handleResend}
              // 1. In-update para ma-disable din habang may timer
              disabled={loading || resendTimer > 0} 
            >
              {/* 2. Ginawang conditional ang text */}
              <Text style={styles.resendText}>
                {resendTimer > 0 ? (
                  // Habang may timer, ipakita ito:
                  `Resend code in ${resendTimer}s`
                ) : (
                  // Pagkatapos ng timer, ipakita ang original text:
                  <>
                    Didn't receive the code?{' '}
                    <Text style={styles.resendLink}>Resend Code</Text>
                  </>
                )}
              </Text>
            </TouchableOpacity>

            {/* verify button */}
            <TouchableOpacity
              style={[styles.verifyBtn, loading && styles.disabledBtn]}
              onPress={handleVerify}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.verifyText}>Verify Code</Text>
              )}
            </TouchableOpacity>

            {/* back to login link */}
            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
              <Text style={styles.backText}>Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default Otp;

// styling for the screen
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#2F3180',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  iconWrap: {
    marginBottom: 8,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ECEBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
    color: '#3B3F90',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F3180',
    marginTop: 8,
    marginBottom: 6,
    textAlign: 'center',
  },
  sub: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  emailText: {
    color: '#2F3180',
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
    marginBottom: 8,
    letterSpacing: 0.6,
  },
  inputsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 14,
  },
  codeInput: {
    width: 54,
    height: 54,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  resendWrapper: {
    marginBottom: 12,
  },
  resendText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  resendLink: {
    color: '#EA580C',
    fontWeight: '700',
  },
  verifyBtn: {
    width: '100%',
    backgroundColor: '#EA580C',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  verifyText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  backText: {
    color: '#2F3180',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  errorMsg: {
    color: '#DC2626',
    fontSize: 12,
    marginBottom: 6,
    marginLeft: 4,
  },
});
