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
import { Lock, Mail, Phone, Sprout } from 'lucide-react-native';
import { AppButton, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { User, UserRole } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation, route }: Props) {
  const role: UserRole = route.params?.role || 'farmer';
  const [authTab, setAuthTab] = useState<'password' | 'otp'>('password');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [onScreenOtp, setOnScreenOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setSession, language, t } = useApp();
  const insets = useSafeAreaInsets();

  const navigateForUser = (loggedInUser: User) => {
    const resolvedRole = loggedInUser.role || role;
    if (resolvedRole === 'farmer') {
      navigation.navigate('FarmerProfileSetup');
    } else {
      navigation.reset({ index: 0, routes: [{ name: 'DealerDashboard' }] });
    }
  };

  const handlePasswordLogin = async () => {
    if (!mobile.trim() || !password.trim()) {
      setError('Please enter your mobile number and password');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({
        mobile: mobile.trim(),
        password,
        role,
        language,
      });
      await setSession(res.user, res.token);
      navigateForUser(res.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to connect to MySQL server'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!mobile.trim()) {
      setError('Please enter your mobile number first');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.sendOtp(mobile.trim());
      setOnScreenOtp(res.demoOtp);
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPLogin = async () => {
    if (!mobile.trim() || otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP shown on screen');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.verifyOtp({
        mobile: mobile.trim(),
        code: otp.trim(),
        role,
        language,
      });
      if (res.user) {
        await setSession(res.user, res.token);
        navigateForUser(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = role === 'farmer' ? t('farmer') : t('dealer');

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
              paddingTop: Math.max(insets.top, 24) + 16,
              paddingBottom: Math.max(insets.bottom, 24),
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Sprout size={32} color={colors.white} />
            </View>
            <Text style={styles.title}>{t('welcomeBack')}</Text>
            <Text style={styles.subtitle}>
              {t('loginSubtitle')} ({roleLabel})
            </Text>
          </View>

          <View style={[styles.card, shadows.md]}>
            <View style={styles.tabBar}>
              <TouchableOpacity
                style={[styles.tab, authTab === 'password' && styles.tabActive]}
                onPress={() => {
                  setAuthTab('password');
                  setError(null);
                }}
              >
                <Text
                  style={[
                    styles.tabText,
                    authTab === 'password' && styles.tabTextActive,
                  ]}
                >
                  {t('password')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, authTab === 'otp' && styles.tabActive]}
                onPress={() => {
                  setAuthTab('otp');
                  setError(null);
                }}
              >
                <Text
                  style={[
                    styles.tabText,
                    authTab === 'otp' && styles.tabTextActive,
                  ]}
                >
                  {t('otp')}
                </Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {authTab === 'password' ? (
              <View style={styles.form}>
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
                  placeholder={t('enterPassword')}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  leftIcon={<Lock size={18} color={colors.gray400} />}
                />
                <AppButton
                  title={t('login')}
                  onPress={handlePasswordLogin}
                  loading={loading}
                  style={styles.submitBtn}
                />
              </View>
            ) : (
              <View style={styles.form}>
                <AppInput
                  label={t('mobileNumber')}
                  placeholder={t('enterMobile')}
                  keyboardType="phone-pad"
                  value={mobile}
                  onChangeText={setMobile}
                  leftIcon={<Phone size={18} color={colors.gray400} />}
                />

                {otpSent && onScreenOtp ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setOtp(onScreenOtp)}
                    style={styles.otpBanner}
                  >
                    <View>
                      <Text style={styles.otpBannerLabel}>
                        Your OTP (saved in MySQL)
                      </Text>
                      <Text style={styles.otpBannerCode}>{onScreenOtp}</Text>
                    </View>
                    <Text style={styles.otpTapHint}>Tap to fill</Text>
                  </TouchableOpacity>
                ) : null}

                {otpSent ? (
                  <AppInput
                    label={t('otp')}
                    placeholder="Enter 6-digit OTP"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onChangeText={(val) =>
                      setOtp(val.replace(/[^0-9]/g, '').slice(0, 6))
                    }
                    leftIcon={<Mail size={18} color={colors.gray400} />}
                  />
                ) : null}

                {!otpSent ? (
                  <AppButton
                    title={t('sendOtp')}
                    onPress={handleSendOTP}
                    loading={loading}
                    style={styles.submitBtn}
                  />
                ) : (
                  <View style={styles.otpActions}>
                    <AppButton
                      title={t('verifyLogin')}
                      onPress={handleOTPLogin}
                      loading={loading}
                      style={styles.submitBtn}
                    />
                    <TouchableOpacity
                      onPress={handleSendOTP}
                      style={styles.resendLinkWrap}
                    >
                      <Text style={styles.footerLink}>{t('resendOtp')}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>{t('dontHaveAccount')} </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Signup', { role })}
              >
                <Text style={styles.footerLink}>{t('signup')}</Text>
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
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.gray100,
    borderRadius: radii.md,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.white,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray600,
  },
  tabTextActive: {
    color: colors.gray900,
  },
  errorBox: {
    backgroundColor: colors.red50,
    borderWidth: 1,
    borderColor: colors.red200,
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    color: colors.red600,
    fontSize: 13,
    fontWeight: '500',
  },
  otpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.green50,
    borderWidth: 1.5,
    borderColor: colors.green500,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  otpBannerLabel: {
    fontSize: 12,
    color: colors.green800,
    fontWeight: '600',
  },
  otpBannerCode: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.green700,
    letterSpacing: 4,
    marginTop: 2,
  },
  otpTapHint: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.green700,
  },
  form: {
    gap: 16,
  },
  otpActions: {
    gap: 10,
  },
  resendLinkWrap: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  submitBtn: {
    marginTop: 4,
    paddingVertical: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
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
