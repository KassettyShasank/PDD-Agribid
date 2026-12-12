import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { CheckCircle, FileText, Upload } from 'lucide-react-native';
import { AppButton } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VerificationUpload'>;

export default function VerificationUploadScreen({ navigation }: Props) {
  const [aadhaarDocUri, setAadhaarDocUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, setUser, t } = useApp();
  const insets = useSafeAreaInsets();

  const handleUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.6,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        if (asset.base64) {
          setUploading(true);
          try {
            const uploaded = await api.uploadImage({
              base64: asset.base64,
              mimeType: asset.mimeType || 'image/jpeg',
            });
            setAadhaarDocUri(uploaded.url);
          } catch (err) {
            Alert.alert(
              'Upload Error',
              err instanceof Error ? err.message : 'Could not upload Aadhaar image'
            );
          } finally {
            setUploading(false);
          }
        } else {
          setAadhaarDocUri(asset.uri);
        }
      }
    } catch {
      Alert.alert('Permission Required', 'Please allow photo library access.');
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (user?.id) {
        const res = await api.updateProfile({
          aadhaarUploaded: true,
          aadhaarDocUrl: aadhaarDocUri || 'aadhaar-verified',
        });
        if (res.user) {
          setUser(res.user);
        }
      }
    } catch {
      if (user) {
        setUser({ ...user, verified: true });
      }
    } finally {
      setLoading(false);
      navigation.reset({ index: 0, routes: [{ name: 'FarmerDashboard' }] });
    }
  };

  const skipToDashboard = () => {
    navigation.reset({ index: 0, routes: [{ name: 'FarmerDashboard' }] });
  };

  return (
    <LinearGradient
      colors={[colors.green50, colors.green100]}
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
          <Text style={styles.title}>{t('verification')}</Text>
          <Text style={styles.subtitle}>{t('uploadAadhaarSub')}</Text>
        </View>

        <View style={[styles.card, shadows.md]}>
          <TouchableOpacity
            onPress={() => void handleUpload()}
            activeOpacity={0.85}
            style={[
              styles.dropZone,
              aadhaarDocUri ? styles.dropZoneUploaded : styles.dropZoneEmpty,
            ]}
          >
            {uploading ? (
              <View style={styles.dropContent}>
                <ActivityIndicator size="large" color={colors.green600} />
                <Text style={styles.emptySub}>Uploading to server...</Text>
              </View>
            ) : aadhaarDocUri ? (
              <View style={styles.dropContent}>
                <CheckCircle size={56} color={colors.green600} />
                <Text style={styles.uploadedTitle}>{t('aadhaarUploaded')}</Text>
                <Text style={styles.uploadedSub}>Tap to change</Text>
              </View>
            ) : (
              <View style={styles.dropContent}>
                <Upload size={56} color={colors.gray400} />
                <Text style={styles.emptyTitle}>{t('uploadAadhaarCard')}</Text>
                <Text style={styles.emptySub}>JPG or PNG (Max 10MB)</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <FileText size={20} color={colors.blue600} style={styles.infoIcon} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoTitle}>Why we need this?</Text>
              <Text style={styles.infoDesc}>
                We verify all farmers to ensure trust and prevent fraud on our
                platform.
              </Text>
            </View>
          </View>

          <AppButton
            title={t('submitVerification')}
            onPress={() => void handleSubmit()}
            loading={loading || uploading}
            disabled={!aadhaarDocUri}
            style={styles.submitBtn}
          />

          <TouchableOpacity onPress={skipToDashboard} style={styles.skipBtn}>
            <Text style={styles.skipText}>{t('skipForNow')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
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
  },
  dropZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radii.lg,
    paddingVertical: 32,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  dropZoneEmpty: {
    borderColor: colors.gray300,
    backgroundColor: colors.white,
  },
  dropZoneUploaded: {
    borderColor: colors.green600,
    backgroundColor: colors.green50,
  },
  dropContent: {
    alignItems: 'center',
  },
  uploadedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.green900,
    marginTop: 10,
  },
  uploadedSub: {
    fontSize: 13,
    color: colors.green600,
    marginTop: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray700,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: colors.gray500,
    marginTop: 4,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.blue50,
    borderWidth: 1,
    borderColor: colors.blue200,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: 20,
  },
  infoIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.blue900,
    marginBottom: 3,
  },
  infoDesc: {
    fontSize: 13,
    color: colors.blue700,
    lineHeight: 18,
  },
  submitBtn: {
    paddingVertical: 16,
  },
  skipBtn: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 14,
    color: colors.gray600,
    fontWeight: '500',
  },
});
