import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Lock, MapPin, Phone, Sprout, User } from 'lucide-react-native';
import { AppButton, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { UserRole } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export default function SignupScreen({ navigation, route }: Props) {
  const role: UserRole =
    route.params?.role === 'dealer' ? 'dealer' : 'farmer';
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setSession, language, t } = useApp();
  const insets = useSafeAreaInsets();

  const handleSignup = async () => {
    if (!name.trim() || !mobile.trim()) {
      setError('Full name and mobile number are required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const signupRes = await api.signup({
        name: name.trim(),
        mobile: mobile.trim(),
        password,
        address: address.trim(),
        role,
        language,
      });
      await setSession(signupRes.user, signupRes.token);

      const otpRes = await api.sendOtp(mobile.trim());
      navigation.navigate('OTPVerification', {
        mobile: mobile.trim(),
        role,
        demoOtp: otpRes.demoOtp,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to register account'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.green50, colors.green100]} style={styles.flex}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(insets.top, 24) + 12,
              paddingBottom: Math.max(insets.bottom, 24),
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Sprout size={32} color={colors.white} />
            </View>
            <Text style={styles.title}>{t('createAccount')}</Text>
            <Text style={styles.subtitle}>
              Join AgriBid as a {role === 'dealer' ? t('dealer') : t('farmer')}
            </Text>
          </View>

          <View style={[styles.card, shadows.md]}>
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <AppInput
              label={t('fullName')}
              placeholder="Enter your full name"
              value={name}
              onChangeText={setName}
              leftIcon={<User size={18} color={colors.gray400} />}
            />
            <AppInput
              label={t('mobileNumber')}
              placeholder={t('enterMobile')}
              keyboardType="phone-pad"
              value={mobile}
              onChangeText={setMobile}
              leftIcon={<Phone size={18} color={colors.gray400} />}
            />
            <AppInput
              label={t('password')}
              placeholder="Min 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              leftIcon={<Lock size={18} color={colors.gray400} />}
            />
            <AppInput
              label={t('address')}
              placeholder="Enter your address"
              multiline
              value={address}
              onChangeText={setAddress}
              leftIcon={<MapPin size={18} color={colors.gray400} />}
            />

            <AppButton
              title={t('continue')}
              onPress={handleSignup}
              loading={loading}
              style={styles.submitBtn}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>{t('alreadyHaveAccount')} </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login', { role })}
              >
                <Text style={styles.footerLink}>{t('login')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    backgroundColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xxl,
    padding: 24,
    gap: 16,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  errorBox: {
    backgroundColor: colors.red50,
    borderWidth: 1,
    borderColor: colors.red200,
    borderRadius: radii.md,
    padding: 12,
  },
  errorText: {
    color: colors.red600,
    fontSize: 13,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: 4,
    paddingVertical: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  footerText: {
    color: colors.gray600,
    fontSize: 14,
  },
  footerLink: {
    color: colors.green600,
    fontWeight: '600',
    fontSize: 14,
  },
});
