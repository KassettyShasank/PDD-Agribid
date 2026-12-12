import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DollarSign, MapPin, Package, Star } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CropDetailsPreview'>;

export default function CropDetailsPreviewScreen({ navigation, route }: Props) {
  const cropData = route.params;
  const { user, t } = useApp();
  const [minPrice, setMinPrice] = useState('');

  const estimatedPrice = parseInt(cropData.quantity || '0', 10) * 50;

  const handlePublish = () => {
    navigation.navigate('PublishCrop', {
      ...cropData,
      minPrice: parseInt(minPrice, 10) || 0,
      estimatedPrice,
    });
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('previewCropDetails')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {cropData.images && cropData.images.length > 0 ? (
          <View style={styles.imagesGrid}>
            {cropData.images.map((uri, index) => (
              <Image
                key={`${uri}-${index}`}
                source={{ uri }}
                style={styles.thumb}
              />
            ))}
          </View>
        ) : null}

        <AppCard style={styles.card}>
          <Text style={styles.cropTitle}>{cropData.cropName}</Text>
          <AppBadge label={cropData.category} variant="green" />

          <View style={styles.infoGrid}>
            <View style={styles.infoTile}>
              <Package size={20} color={colors.gray600} />
              <View>
                <Text style={styles.tileLabel}>{t('quantity')}</Text>
                <Text style={styles.tileValue}>
                  {cropData.quantity} {cropData.unit}
                </Text>
              </View>
            </View>

            <View style={styles.infoTile}>
              <Star size={20} color={colors.yellow500} />
              <View>
                <Text style={styles.tileLabel}>Quality</Text>
                <Text style={styles.tileValue}>
                  Grade {cropData.qualityGrade || 'A'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.locationTile}>
            <MapPin size={20} color={colors.gray600} />
            <View>
              <Text style={styles.tileLabel}>Location</Text>
              <Text style={styles.tileValue}>
                {user?.farmLocation || 'Not specified'}
              </Text>
            </View>
          </View>

          <View style={styles.estimateBox}>
            <View style={styles.estimateHeader}>
              <DollarSign size={18} color={colors.blue600} />
              <Text style={styles.estimateTitle}>Estimated Price</Text>
            </View>
            <Text style={styles.estimateVal}>
              ₹{estimatedPrice.toLocaleString()}
            </Text>
            <Text style={styles.estimateSub}>Based on current market rates</Text>
          </View>
        </AppCard>

        <AppCard style={styles.card}>
          <Text style={styles.minPriceTitle}>{t('setMinPrice')}</Text>
          <Text style={styles.minPriceSub}>
            Dealers won't be able to bid below this amount
          </Text>
          <AppInput
            placeholder="Enter minimum price"
            keyboardType="numeric"
            value={minPrice}
            onChangeText={setMinPrice}
            leftIcon={<Text style={styles.rupeePrefix}>₹</Text>}
          />
        </AppCard>

        <AppButton
          title={t('publishCrop')}
          onPress={handlePublish}
          disabled={!minPrice.trim()}
          style={styles.publishBtn}
        />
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
    gap: 18,
    paddingBottom: 36,
  },
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thumb: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: radii.sm,
  },
  card: {
    padding: 20,
    gap: 14,
  },
  cropTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.gray900,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  infoTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.sm,
  },
  locationTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.sm,
  },
  tileLabel: {
    fontSize: 12,
    color: colors.gray600,
  },
  tileValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
    marginTop: 2,
  },
  estimateBox: {
    backgroundColor: colors.blue50,
    borderWidth: 1,
    borderColor: colors.blue200,
    borderRadius: radii.md,
    padding: 14,
  },
  estimateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  estimateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.blue900,
  },
  estimateVal: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.blue600,
  },
  estimateSub: {
    fontSize: 13,
    color: colors.blue700,
    marginTop: 2,
  },
  minPriceTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  minPriceSub: {
    fontSize: 13,
    color: colors.gray600,
  },
  rupeePrefix: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray500,
  },
  publishBtn: {
    paddingVertical: 17,
  },
});
