import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MapPin, MessageCircle, Package, Phone, Star } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppHeader,
  ImageWithFallback,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { cropImages } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'CropMarketplaceDetail'
>;

export default function CropMarketplaceDetailScreen({
  navigation,
  route,
}: Props) {
  const { id } = route.params;
  const { crops, user, withdrawBid, t } = useApp();
  const [withdrawing, setWithdrawing] = useState(false);
  const crop = crops.find((c) => c.id === id);
  const myBid =
    crop && user?.role === 'dealer'
      ? crop.bids.find((b) => b.dealerId === user.id)
      : undefined;

  const handleWithdrawBid = () => {
    if (!crop || !myBid) return;
    Alert.alert(
      t('withdrawBid'),
      `Withdraw your bid of ₹${myBid.amount.toLocaleString()}?`,
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('withdrawBid'),
          style: 'destructive',
          onPress: async () => {
            setWithdrawing(true);
            try {
              await withdrawBid(crop.id, myBid.id);
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Failed to withdraw bid'
              );
            } finally {
              setWithdrawing(false);
            }
          },
        },
      ]
    );
  };

  if (!crop) {
    return (
      <View style={styles.container}>
        <AppHeader
          title="Crop Details"
          variant="blue"
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.gray600 }}>Crop listing not found.</Text>
        </View>
      </View>
    );
  }

  const heroUri = crop.images[0] || cropImages[crop.name] || cropImages.Wheat;

  return (
    <View style={styles.container}>
      <AppHeader
        title="Crop Details"
        variant="blue"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ImageWithFallback uri={heroUri} style={styles.heroImage} />

        <View style={styles.body}>
          {/* Main Title & Grade */}
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.cropName}>{crop.name}</Text>
              <AppBadge label={crop.category} variant="green" />
            </View>
            <View style={styles.gradeCol}>
              <Text style={styles.gradeLabel}>Quality Grade</Text>
              <Text style={styles.gradeVal}>{crop.qualityGrade}</Text>
            </View>
          </View>

          {/* Details Grid */}
          <View style={styles.gridRow}>
            <AppCard style={styles.gridCard}>
              <View style={styles.tileRow}>
                <Package size={20} color={colors.gray600} />
                <View>
                  <Text style={styles.tileLabel}>Quantity</Text>
                  <Text style={styles.tileVal}>
                    {crop.quantity} {crop.unit}
                  </Text>
                </View>
              </View>
            </AppCard>

            <AppCard style={styles.gridCard}>
              <View style={styles.tileRow}>
                <Star size={20} color={colors.yellow500} />
                <View>
                  <Text style={styles.tileLabel}>Quality Score</Text>
                  <Text style={styles.tileVal}>{crop.qualityScore}/100</Text>
                </View>
              </View>
            </AppCard>
          </View>

          {/* Farmer Info */}
          <AppCard style={styles.card}>
            <Text style={styles.cardTitle}>Farmer Information</Text>
            <View style={styles.farmerRow}>
              <View style={styles.farmerLeft}>
                <AppAvatar label={crop.farmerName} size={48} />
                <View>
                  <Text style={styles.farmerName}>{crop.farmerName}</Text>
                  <View style={styles.locRow}>
                    <MapPin size={14} color={colors.gray600} />
                    <Text style={styles.locText}>{crop.location}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.farmerActions}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Chat', {
                      dealerId: crop.farmerId,
                      dealerName: crop.farmerName,
                      cropId: crop.id,
                    })
                  }
                  style={styles.phoneBtn}
                >
                  <MessageCircle size={18} color={colors.gray900} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (crop.farmerMobile) {
                      void Linking.openURL(`tel:${crop.farmerMobile}`);
                    } else {
                      Alert.alert('Unavailable', 'Farmer mobile number is not available.');
                    }
                  }}
                  style={styles.phoneBtn}
                >
                  <Phone size={18} color={colors.gray900} />
                </TouchableOpacity>
              </View>
            </View>
          </AppCard>

          {/* AI Quality Report */}
          <LinearGradient
            colors={[colors.purple50, colors.pink50]}
            style={styles.aiCard}
          >
            <Text style={styles.aiTitle}>AI Quality Report</Text>
            <View style={styles.aiList}>
              <View style={styles.aiRow}>
                <Text style={styles.aiKey}>Freshness</Text>
                <Text style={styles.aiVal}>{crop.freshness || 'Excellent'}</Text>
              </View>
              <View style={styles.aiRow}>
                <Text style={styles.aiKey}>Color Quality</Text>
                <Text style={styles.aiVal}>{crop.colorQuality || 'Very Good'}</Text>
              </View>
              <View style={styles.aiRow}>
                <Text style={styles.aiKey}>Defects</Text>
                <Text style={styles.aiVal}>{crop.defectsNote || 'None Detected'}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Pricing */}
          <AppCard style={styles.card}>
            <Text style={styles.cardTitle}>{t('pricingInfo')}</Text>
            <View style={styles.pricingList}>
              <View style={styles.priceRow}>
                <Text style={styles.priceKey}>{t('minPrice')}</Text>
                <Text style={styles.priceVal}>
                  ₹{crop.minPrice.toLocaleString()}
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceKey}>{t('estMarketPrice')}</Text>
                <Text style={styles.priceEst}>
                  ₹{crop.estimatedPrice.toLocaleString()}
                </Text>
              </View>
            </View>
          </AppCard>

          {myBid ? (
            <AppCard style={styles.myBidCard}>
              <View style={styles.priceRow}>
                <Text style={styles.cardTitle}>{t('myPlacedBids')}</Text>
                <Text style={styles.myBidAmount}>
                  ₹{myBid.amount.toLocaleString()}
                </Text>
              </View>
              <Text style={styles.locText}>
                {t('preferredPickupDate')}: {myBid.pickupDate || 'Scheduled'}
              </Text>
              <View style={styles.myBidActions}>
                <AppButton
                  title={t('updateYourBid')}
                  variant="blue"
                  onPress={() =>
                    navigation.navigate('PlaceBid', {
                      id: crop.id,
                      existingBid: {
                        id: myBid.id,
                        amount: myBid.amount,
                        pickupDate: myBid.pickupDate,
                      },
                    })
                  }
                  style={styles.myBidBtn}
                />
                <AppButton
                  title={t('withdrawBid')}
                  variant="outline"
                  loading={withdrawing}
                  onPress={handleWithdrawBid}
                  style={styles.myBidBtn}
                />
              </View>
            </AppCard>
          ) : (
            <AppButton
              title={t('placeYourBid')}
              variant="blue"
              onPress={() => navigation.navigate('PlaceBid', { id: crop.id })}
              style={styles.bidBtn}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  heroImage: {
    width: '100%',
    height: 240,
    backgroundColor: colors.gray200,
  },
  body: {
    padding: 20,
    gap: 18,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cropName: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 8,
  },
  gradeCol: {
    alignItems: 'flex-end',
  },
  gradeLabel: {
    fontSize: 13,
    color: colors.gray600,
  },
  gradeVal: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.green600,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    flex: 1,
    padding: 14,
  },
  tileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tileLabel: {
    fontSize: 12,
    color: colors.gray600,
  },
  tileVal: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
    marginTop: 2,
  },
  card: {
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
  },
  farmerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  farmerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  farmerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray900,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontSize: 13,
    color: colors.gray600,
  },
  farmerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  phoneBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.purple200,
    padding: 16,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.purple900,
    marginBottom: 10,
  },
  aiList: {
    gap: 8,
  },
  aiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  aiKey: {
    fontSize: 14,
    color: colors.purple700,
  },
  aiVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.purple900,
  },
  pricingList: {
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceKey: {
    fontSize: 14,
    color: colors.gray600,
  },
  priceVal: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
  },
  priceEst: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.green600,
  },
  bidBtn: {
    paddingVertical: 17,
  },
  myBidCard: {
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.blue200,
    backgroundColor: colors.blue50,
  },
  myBidAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.blue700,
  },
  myBidActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  myBidBtn: {
    flex: 1,
  },
});
