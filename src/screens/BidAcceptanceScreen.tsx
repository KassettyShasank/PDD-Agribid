import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle, Sparkles } from 'lucide-react-native';
import { AppButton, AppCard, ConfettiBurst } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BidAcceptance'>;

export default function BidAcceptanceScreen({ navigation, route }: Props) {
  const { cropId, bidId } = route.params;
  const { crops, acceptBid, t } = useApp();
  const insets = useSafeAreaInsets();

  const crop = crops.find((c) => c.id === cropId);
  const bid = crop?.bids.find((b) => b.id === bidId);

  useEffect(() => {
    if (cropId && bidId) {
      void acceptBid(cropId, bidId).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropId, bidId]);

  return (
    <LinearGradient
      colors={[colors.green50, colors.emerald50, colors.teal50]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <ConfettiBurst active />

      <View style={[styles.card, shadows.lg]}>
        <LinearGradient
          colors={[colors.green500, colors.emerald600]}
          style={styles.badgeCircle}
        >
          <CheckCircle size={72} color={colors.white} strokeWidth={2.5} />
          <Sparkles
            size={22}
            color={colors.yellow400}
            style={styles.sparkTop}
          />
          <Sparkles
            size={18}
            color={colors.yellow300}
            style={styles.sparkBottom}
          />
        </LinearGradient>

        <Text style={styles.title}>{t('bidAccepted')}</Text>
        <Text style={styles.subtitle}>
          Congratulations! You've accepted the bid from
        </Text>
        <Text style={styles.dealerName}>{bid?.dealerName}</Text>

        {crop && bid ? (
          <AppCard style={styles.summaryCard} elevation="none">
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Crop</Text>
              <Text style={styles.summaryVal}>
                {crop.name} ({crop.quantity} {crop.unit})
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Accepted Amount</Text>
              <Text style={styles.summaryHighlight}>
                ₹{bid.amount.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Pickup Date</Text>
              <Text style={styles.summaryVal}>{bid.pickupDate}</Text>
            </View>
          </AppCard>
        ) : null}

        <View style={styles.actions}>
          <AppButton
            title="Contact Dealer"
            onPress={() =>
              navigation.navigate('Chat', {
                dealerId: bid?.dealerId,
                dealerName: bid?.dealerName,
                cropId: crop?.id,
              })
            }
          />
          <AppButton
            title={t('rateDealer')}
            variant="outline"
            onPress={() =>
              navigation.navigate('Feedback', {
                dealerId: bid?.dealerId,
                dealerName: bid?.dealerName,
              })
            }
          />
          <AppButton
            title={t('backToDashboard')}
            variant="outline"
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'FarmerDashboard' }],
              })
            }
          />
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
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xxl,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  badgeCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  sparkTop: {
    position: 'absolute',
    top: 10,
    right: 18,
  },
  sparkBottom: {
    position: 'absolute',
    bottom: 14,
    left: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
  },
  dealerName: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.green600,
    marginTop: 4,
    marginBottom: 20,
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: colors.gray50,
    gap: 10,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryKey: {
    fontSize: 14,
    color: colors.gray600,
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  summaryHighlight: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.green600,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
});
