import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Smartphone } from 'lucide-react-native';
import { AppButton } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OTPVerification'>;

export default function OTPVerificationScreen({ navigation, route }: Props) {
  const [otp, setOtp] = useState('');
  const [onScreenOtp, setOnScreenOtp] = useState<string | null>(
    route.params?.demoOtp || null
  );
  const [resendTimer, setResendTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { setSession, language, t } = useApp();
  const insets = useSafeAreaInsets();
  const mobile = route.params?.mobile || '';
  const role = route.params?.role || 'farmer';

  useEffect(() => {
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleResend = async () => {
    if (!mobile) return;
    setError(null);
    try {
      const res = await api.sendOtp(mobile);
      setOnScreenOtp(res.demoOtp);
      setResendTimer(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP');
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.verifyOtp({
        mobile,
        code: otp,
        role,
        language,
      });
      if (res.user) {
        await setSession(res.user, res.token);
      }
      if (role === 'farmer') {
        navigation.navigate('FarmerProfileSetup');
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'DealerDashboard' }] });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.green50, colors.green100]} style={styles.flex}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 24),
            paddingBottom: Math.max(insets.bottom, 24),
          },
        ]}
      >
        <View style={styles.inner}>
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Smartphone size={32} color={colors.white} />
            </View>
            <Text style={styles.title}>{t('verifyMobile')}</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to{'\n'}
              <Text style={styles.mobileBold}>{mobile || 'your number'}</Text>
            </Text>
          </View>

          <View style={[styles.card, shadows.md]}>
            {onScreenOtp ? (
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

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => inputRef.current?.focus()}
              style={styles.otpRow}
            >
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const char = otp[index] || '';
                const isFocused = otp.length === index;
                return (
                  <View
                    key={index}
                    style={[styles.otpSlot, isFocused && styles.otpSlotFocused]}
                  >
                    <Text style={styles.otpChar}>{char}</Text>
                  </View>
                );
              })}
            </Pressable>

            <TextInput
              ref={inputRef}
              value={otp}
              onChangeText={(val) =>
                setOtp(val.replace(/[^0-9]/g, '').slice(0, 6))
              }
              keyboardType="number-pad"
              maxLength={6}
              style={styles.hiddenInput}
              autoFocus
            />

            <AppButton
              title={t('verifyContinue')}
              onPress={handleVerify}
              loading={loading}
              disabled={otp.length !== 6}
              style={styles.verifyBtn}
            />

            <View style={styles.resendWrap}>
              {resendTimer > 0 ? (
                <Text style={styles.resendText}>
                  Resend code in <Text style={styles.resendBold}>{resendTimer}s</Text>
                </Text>
              ) : (
                <TouchableOpacity onPress={handleResend}>
                  <Text style={styles.resendLink}>{t('resendOtp')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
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
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
    lineHeight: 22,
  },
  mobileBold: {
    fontWeight: '700',
    color: colors.gray900,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xxl,
    padding: 24,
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
    marginBottom: 18,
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
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 28,
  },
  otpSlot: {
    flex: 1,
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.gray200,
    backgroundColor: '#F3F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpSlotFocused: {
    borderColor: colors.green600,
    backgroundColor: colors.green50,
  },
  otpChar: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.gray900,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  verifyBtn: {
    paddingVertical: 16,
  },
  resendWrap: {
    alignItems: 'center',
    marginTop: 20,
  },
  resendText: {
    fontSize: 14,
    color: colors.gray600,
  },
  resendBold: {
    fontWeight: '700',
    color: colors.gray900,
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.green600,
  },
});
