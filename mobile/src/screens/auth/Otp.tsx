import React, { useRef, useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParams } from '../../navigation/navigation.type';


type Props = NativeStackScreenProps<RootStackParams, 'Otp'>;

const Otp: React.FC<Props> = ({ route, navigation }) => {
  // get the email passed from the previous screen
  const email = route.params?.email ?? '';
  // store each number of the 4-digit code in an array
  const [code, setCode] = useState<string[]>(['', '', '', '']);

  // shows loading spinner while verifying or resending
  const [loading, setLoading] = useState(false);

  // to control focus between the 4 input boxes
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // runs whenever the user types in one of the input boxes
  const handleCodeChange = (text: string, index: number) => {
    // only allow numbers
    const filtered = text.replace(/[^0-9]/g, '');

    // if pasted multiple numbers, keep only the first one
    if (filtered.length > 1) {
      text = filtered.charAt(0);
    } else {
      text = filtered;
    }

    // update the code array with the new number
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    // move to the next box automatically after typing
    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // remove focus from the last box when done
    if (index === 3 && text) {
      inputRefs.current[index]?.blur();
    }
  };

  // runs when user presses Backspace
  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace') {
      // if current box is empty, go back to the previous box
      if (!code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
      }
    }
  };

  // checks if the entered code is correct
  const handleVerify = async () => {
    // console.log(`${apiUrl} VERIFY TRIGGERED`);
    
    const entered = code.join(''); // combine all 4 digits
    if (entered.length < 4) {
      Alert.alert('Incomplete code', 'Please enter the full 4-digit code.');
      return;
    }

    setLoading(true);
    try {
      // fake API call (you can replace this with real one later)
      setTimeout(() => {
        setLoading(false);
        if (entered === '1234') {
          // if correct code, go back to login screen
          Alert.alert('Success', 'Code verified successfully', [
            {
              text: 'OK',
              //LEMME ADJUST LATER
              onPress: () => navigation.navigate('Login'),
            },
          ]);
        } else {
          // if wrong code
          Alert.alert('Invalid code', 'The code you entered is incorrect.');
        }
      }, 1200);
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  // sends a new code to the user’s email
  const handleResend = async () => {
    setLoading(true);
    try {
      // fake API resend (replace with your actual backend)
      setTimeout(() => {
        setLoading(false);
        Alert.alert('Resent', `A new code has been sent to ${email || 'your email'}.`);
      }, 1000);
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to resend. Please try again.');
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
              <Text style={styles.emailText}>{email || 'your@email.com'}</Text>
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

            {/* resend code link */}
            <TouchableOpacity
              style={styles.resendWrapper}
              onPress={handleResend}
              disabled={loading}
            >
              <Text style={styles.resendText}>
                Didn't receive the code?{' '}
                <Text style={styles.resendLink}>Resend Code</Text>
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
});
