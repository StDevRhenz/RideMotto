import React, { useState, useCallback } from 'react';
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
  BackHandler,
} from 'react-native';
import { RootStackParams } from '../../navigation/navigation.type';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IresetPasswordRequest } from '../../types/authInterface';
import { resetPasswordRequest } from '../../services/authService';


import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';

import { saveUserSession } from '../../utils/authStorage';
import { useAuthStore } from '../../store/useAuthStore';

// type Props = NativeStackScreenProps<RootStackParams, 'NewPassword'>;

const NewPassword = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const route = useRoute<RouteProp<RootStackParams, 'NewPassword'>>();
  const emailParam = route.params?.email ?? '';

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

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


  
  const setUser = useAuthStore(s => s.setUser);

  const handleConfirmPassword = async () => {
    if (loading) return;
    setErrorMsg('');
    setLoading(true);

    try {
      const payload: IresetPasswordRequest = {
        email: emailParam,
        newPassword: password,
      };

      const res = await resetPasswordRequest(payload);
      Alert.alert('Password Updated', 'You can now log in with your new password.');
      // Alert.alert('Success', 'Your password has been updated. Please log in again.');
      // if (res.user) {
      //   const convertToString = {
      //     ...res.user,
      //     user_id: res.user.user_id?.toString(),
      //   };

      //   setUser(convertToString);
      //   await saveUserSession(convertToString);
        
      //   navigation.reset({
      //     index: 0,
      //     routes: [
      //       {
      //         name: res.user.role === 'mechanic'
      //           ? 'MechanicTab'
      //           : 'CustomerTabs',
      //       },
      //     ],
      //   });
      // }

        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      return true;
    } catch (err: any) {
      let msg = 'Check your internet connection.';

      const rawMsg = err?.response?.data?.message || err?.message || err?.error;
      if (typeof rawMsg === 'string') {
        try {
          const parsed = JSON.parse(rawMsg);
          msg = parsed?.message || parsed?.error || parsed?.detail || rawMsg;
        } catch {
          msg = rawMsg;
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
            onPress={handleConfirmPassword}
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
