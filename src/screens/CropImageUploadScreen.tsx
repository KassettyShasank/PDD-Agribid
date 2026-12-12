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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Camera, X } from 'lucide-react-native';
import { AppButton, AppCard, AppHeader } from '../components/ui';
import { useApp } from '../context/AppContext';
import { cropImages } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CropImageUpload'>;

export default function CropImageUploadScreen({ navigation, route }: Props) {
  const cropData = route.params;
  const { t } = useApp();
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handlePickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: Math.max(1, 5 - images.length),
        quality: 0.6,
        base64: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        setUploading(true);
        const uploadedUrls: string[] = [];
        try {
          for (const asset of result.assets) {
            if (asset.base64) {
              const res = await api.uploadImage({
                base64: asset.base64,
                mimeType: asset.mimeType || 'image/jpeg',
              });
              uploadedUrls.push(res.url);
            } else {
              uploadedUrls.push(asset.uri);
            }
          }
          setImages((prev) => [...prev, ...uploadedUrls].slice(0, 5));
        } catch (err) {
          Alert.alert(
            'Upload Failed',
            err instanceof Error ? err.message : 'Failed to upload crop photos'
          );
        } finally {
          setUploading(false);
        }
      }
    } catch {
      const fallback = cropImages[cropData.cropName] || cropImages.Wheat;
      setImages((prev) => [...prev, fallback].slice(0, 5));
    }
  };

  const addSamplePhoto = () => {
    const sample = cropImages[cropData.cropName] || cropImages.Wheat;
    setImages((prev) => [...prev, sample].slice(0, 5));
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('uploadCropPhotos')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard style={styles.card} elevation="md">
          <Text style={styles.helper}>
            Upload clear photos of your crop for better quality assessment
          </Text>

          <TouchableOpacity
            onPress={() => void handlePickImages()}
            activeOpacity={0.8}
            disabled={uploading}
            style={styles.uploadZone}
          >
            {uploading ? (
              <>
                <ActivityIndicator size="large" color={colors.green600} />
                <Text style={styles.uploadSub}>Uploading photos to server...</Text>
              </>
            ) : (
              <>
                <Camera size={56} color={colors.gray400} />
                <Text style={styles.uploadTitle}>{t('addPhotos')}</Text>
                <Text style={styles.uploadSub}>Upload up to 5 images</Text>
              </>
            )}
          </TouchableOpacity>

          {images.length === 0 ? (
            <TouchableOpacity onPress={addSamplePhoto} style={styles.sampleLink}>
              <Text style={styles.sampleText}>
                + Add sample crop photo for preview
              </Text>
            </TouchableOpacity>
          ) : null}

          {images.length > 0 ? (
            <View style={styles.grid}>
              {images.map((uri, index) => (
                <View key={`${uri}-${index}`} style={styles.thumbWrap}>
                  <Image source={{ uri }} style={styles.thumb} />
                  <TouchableOpacity
                    onPress={() => removeImage(index)}
                    style={styles.removeBtn}
                  >
                    <X size={14} color={colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : null}

          <AppButton
            title={t('analyzeWithAi')}
            onPress={() =>
              navigation.navigate('AICropAnalysis', {
                ...cropData,
                images,
              })
            }
            disabled={images.length === 0 || uploading}
            style={styles.analyzeBtn}
          />
        </AppCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  scroll: {
    padding: 20,
  },
  card: {
    padding: 20,
  },
  helper: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  uploadZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.gray300,
    borderRadius: radii.lg,
    paddingVertical: 32,
    alignItems: 'center',
    marginBottom: 14,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray700,
    marginTop: 10,
  },
  uploadSub: {
    fontSize: 13,
    color: colors.gray500,
    marginTop: 4,
  },
  sampleLink: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 14,
  },
  sampleText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.green600,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  thumbWrap: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radii.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.red500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzeBtn: {
    paddingVertical: 16,
  },
});
