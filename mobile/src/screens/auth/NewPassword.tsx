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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IresetPasswordRequest } from '../../types/authInterface';
import { resetPasswordRequest } from '../../services/authService';


import { saveUserSession } from '../../utils/authStorage';


type Props = NativeStackScreenProps<RootStackParams, 'NewPassword'>;

const NewPassword: React.FC<Props> = ({ route, navigation }) => {
  const emailParam = route.params?.email ?? '';
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

const handleNavigate = async () => {
  setErrorMsg('');
  setLoading(true);

  const payload: IresetPasswordRequest = { email: emailParam, newPassword: password };

  try {
    const res = await resetPasswordRequest(payload);

    if (res.user) {
      await saveUserSession(res.user);
    }
    
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'CustomerTabs',
          params: { screen: 'Profile', params: { email: emailParam } },
        },
      ],
    });

    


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

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>Change Password</Text>
          <Text style={{textAlign: 'center', marginBottom: 8, color: '#888'}}>Email: {emailParam}</Text>
          <View style={[styles.inputWrapper, {marginBottom: 5}]}> 
            <Text style={styles.icon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#888"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.eyeIcon}>{showPassword ? '👁' : '👁‍🗨'}</Text>
            </TouchableOpacity>
          </View>

          {!!errorMsg && <Text style={styles.errorMsg}>{errorMsg}</Text>}
          
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={handleNavigate}
          >
            <Text style={styles.confirmText}>Confirm</Text>
          </TouchableOpacity>
          
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

export default NewPassword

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
    minHeight: 260,
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2F3180',
    textAlign: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F8833A',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    minHeight: 48,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    color: '#6B7280',
  },
  eyeIcon: {
    fontSize: 16,
    color: '#6B7280',
    marginLeft: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    paddingVertical: 8,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  confirmBtn: {
    backgroundColor: '#F8833A',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorMsg: {
    color: '#DC2626',
    fontSize: 12,
    marginBottom: 20,
    marginLeft: 4,
  },
});
