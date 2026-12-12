import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Camera, MapPin, Sprout } from 'lucide-react-native';
import { AppButton, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'FarmerProfileSetup'>;

const cropOptions = [
  'Wheat',
  'Rice',
  'Cotton',
  'Sugarcane',
  'Corn',
  'Tomatoes',
  'Potatoes',
  'Onions',
];

export default function FarmerProfileSetupScreen({ navigation }: Props) {
  const { user, setUser, language, t } = useApp();
  const [profilePhoto, setProfilePhoto] = useState<string | null>(
    user?.profilePhoto || null
  );
  const [farmLocation, setFarmLocation] = useState(user?.farmLocation || '');
  const [mainCrops, setMainCrops] = useState<string[]>(user?.mainCrops || []);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.base64) {
        setUploadingPhoto(true);
        try {
          const uploaded = await api.uploadImage({
            base64: asset.base64,
            mimeType: asset.mimeType || 'image/jpeg',
          });
          setProfilePhoto(uploaded.url);
        } catch (err) {
          Alert.alert(
            'Upload Failed',
            err instanceof Error ? err.message : 'Could not upload photo'
          );
          setProfilePhoto(asset.uri);
        } finally {
          setUploadingPhoto(false);
        }
      } else {
        setProfilePhoto(asset.uri);
      }
    }
  };

  const toggleCrop = (crop: string) => {
    setMainCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  const handleContinue = async () => {
    setLoading(true);
    try {
      if (user?.id) {
        const res = await api.updateProfile({
          farmLocation: farmLocation.trim() || undefined,
          profilePhoto: profilePhoto || undefined,
          mainCrops,
          language,
        });
        if (res.user) {
          setUser(res.user);
        }
      }
    } catch {
      if (user) {
        setUser({
          ...user,
          profilePhoto: profilePhoto || undefined,
          farmLocation,
          mainCrops,
        });
      }
    } finally {
      setLoading(false);
      navigation.navigate('VerificationUpload');
    }
  };

  return (
    <LinearGradient colors={[colors.green50, colors.green100]} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top, 24) + 8,
            paddingBottom: Math.max(insets.bottom, 24),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('completeProfile')}</Text>
          <Text style={styles.subtitle}>Help us know you better</Text>
        </View>

        <View style={[styles.card, shadows.md]}>
          <View style={styles.photoSection}>
            <Text style={styles.photoLabel}>{t('profilePhoto')}</Text>
            <TouchableOpacity
              onPress={() => void pickPhoto()}
              activeOpacity={0.85}
              style={styles.avatarWrap}
            >
              <View style={styles.avatarCircle}>
                {uploadingPhoto ? (
                  <ActivityIndicator color={colors.green600} />
                ) : profilePhoto ? (
                  <Image
                    source={{ uri: profilePhoto }}
                    style={styles.avatarImg}
                  />
                ) : (
                  <Camera size={40} color={colors.gray400} />
                )}
              </View>
              <View style={styles.cameraBadge}>
                <Camera size={18} color={colors.white} />
              </View>
            </TouchableOpacity>
          </View>

          <AppInput
            label={t('farmLocation')}
            placeholder="Enter your farm location"
            value={farmLocation}
            onChangeText={setFarmLocation}
            leftIcon={<MapPin size={18} color={colors.gray400} />}
          />

          <View>
            <Text style={styles.sectionLabel}>{t('mainCrops')}</Text>
            <View style={styles.cropsGrid}>
              {cropOptions.map((crop) => {
                const selected = mainCrops.includes(crop);
                return (
                  <TouchableOpacity
                    key={crop}
                    activeOpacity={0.85}
                    onPress={() => toggleCrop(crop)}
                    style={[
                      styles.cropBtn,
                      selected ? styles.cropSelected : styles.cropDefault,
                    ]}
                  >
                    <Sprout
                      size={18}
                      color={selected ? colors.green600 : colors.gray400}
                    />
                    <Text
                      style={[
                        styles.cropText,
                        { color: selected ? colors.green900 : colors.gray700 },
                      ]}
                    >
                      {crop}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <AppButton
            title={t('continue')}
            onPress={() => void handleContinue()}
            loading={loading || uploadingPhoto}
            style={styles.continueBtn}
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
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
    gap: 20,
  },
  photoSection: {
    alignItems: 'center',
  },
  photoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 14,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.green600,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 10,
  },
  cropsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  cropBtn: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: radii.md,
    borderWidth: 2,
  },
  cropSelected: {
    borderColor: colors.green600,
    backgroundColor: colors.green50,
  },
  cropDefault: {
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  cropText: {
    fontSize: 15,
    fontWeight: '500',
  },
  continueBtn: {
    paddingVertical: 16,
  },
});
