import { useState, useCallback } from 'react';
import { loginRequest } from '../services/authService';
import { saveUserSession } from '../utils/authStorage';
import { ILoginRequest } from '../types/authInterface';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParams } from '../navigation/navigation.type';

export const useAuth = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const login = useCallback(async (email: string, password: string) => {

    setErrorMsg('');

    setLoading(true);

    const payload: ILoginRequest = { email, password };

    try {
      const res = await loginRequest(payload);

      if (res.user && res.user.token) {

        await saveUserSession(res.user);

        const target = res.user.role === 'mechanic' ? 'MechanicTab' : 'CustomerTab';
        
        navigation.reset({
          index: 0,
          routes: [
            {
              name: target,
              params: { user: res.user },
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
      if (error && typeof error.message === 'string') {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed && (parsed.message || parsed.error)) {
            msg = parsed.message || parsed.error || msg;
          }
        } catch {
          msg = error.message;
        }
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
    return false;
  }, [navigation]);

  return {
    login,
    loading,
    errorMsg,
    setErrorMsg,
  };
};
