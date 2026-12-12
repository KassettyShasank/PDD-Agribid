import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Calendar,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  TrendingUp,
} from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppHeader,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api, DealerRatingsResponse } from '../services/api';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BidDetails'>;

export default function BidDetailsScreen({ navigation, route }: Props) {
  const { cropId, bidId } = route.params;
  const { crops, t } = useApp();

  const crop = crops.find((c) => c.id === cropId);
  const bid = crop?.bids.find((b) => b.id === bidId);

  const [dealerData, setDealerData] = useState<DealerRatingsResponse | null>(
    null
  );

  useEffect(() => {
    if (!bid?.dealerId) return;
    void api
      .getDealerRatings(bid.dealerId)
      .then((res) => setDealerData(res))
      .catch(() => {});
  }, [bid?.dealerId]);

  if (!crop || !bid) {
    return (
      <View style={styles.container}>
        <AppHeader title="Bid Details" onBack={() => navigation.goBack()} />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Bid not found</Text>
        </View>
      </View>
    );
  }

  const dealerLocation =
    dealerData?.dealer?.location || bid.dealerLocation || 'Tamil Nadu';
  const totalPurchases =
    dealerData?.dealer?.totalPurchases ?? bid.dealerPurchases ?? 0;
  const previousTx = dealerData?.previousTransactions ?? [];

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('bidDetails')}
        subtitle={`${crop.name} - ${crop.quantity} ${crop.unit}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Dealer Info */}
        <AppCard style={styles.card}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('DealerRatings', { id: bid.dealerId })
            }
            style={styles.dealerTop}
          >
            <AppAvatar
              label={bid.dealerName}
              size={60}
              backgroundColor={colors.blue600}
            />
            <View style={styles.dealerMeta}>
              <Text style={styles.dealerName}>{bid.dealerName}</Text>
              <View style={styles.ratingRow}>
                <Star
                  size={15}
                  color={colors.yellow500}
                  fill={colors.yellow500}
                />
                <Text style={styles.ratingVal}>{bid.dealerRating}</Text>
                <Text style={styles.purchasesText}>
                  ({totalPurchases} purchases) • View Reviews
                </Text>
              </View>
              <AppBadge
                label={`Trust Score: ${bid.trustScore}%`}
                variant="green"
              />
            </View>
          </TouchableOpacity>

          <View style={styles.locationRow}>
            <MapPin size={16} color={colors.gray600} />
            <Text style={styles.locationText}>{dealerLocation}</Text>
          </View>

          <View style={styles.btnRow}>
            <AppButton
              title="Chat"
              variant="outline"
              leftIcon={<MessageCircle size={16} color={colors.gray900} />}
              onPress={() =>
                navigation.navigate('Chat', {
                  dealerId: bid.dealerId,
                  dealerName: bid.dealerName,
                  cropId: crop.id,
                })
              }
              style={styles.halfBtn}
            />
            <AppButton
              title="Call"
              variant="outline"
              leftIcon={<Phone size={16} color={colors.gray900} />}
              onPress={() => {
                if (bid.dealerMobile) {
                  void Linking.openURL(`tel:${bid.dealerMobile}`);
                } else {
                  Alert.alert('Unavailable', 'Dealer mobile number is not available.');
                }
              }}
              style={styles.halfBtn}
            />
          </View>
        </AppCard>

        {/* Offered Amount */}
        <LinearGradient
          colors={[colors.green50, colors.emerald50]}
          style={styles.amountCard}
        >
          <Text style={styles.offeredLabel}>Offered Amount</Text>
          <Text style={styles.offeredAmount}>
            ₹{bid.amount.toLocaleString()}
          </Text>
          <View style={styles.aboveMinRow}>
            <TrendingUp size={16} color={colors.green600} />
            <Text style={styles.aboveMinText}>
              ₹{(bid.amount - crop.minPrice).toLocaleString()} above minimum
            </Text>
          </View>
        </LinearGradient>

        {/* Pickup Details */}
        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Pickup Details</Text>
          <View style={styles.pickupTile}>
            <Calendar size={20} color={colors.gray600} />
            <View>
              <Text style={styles.tileLabel}>Preferred Pickup Date</Text>
              <Text style={styles.tileValue}>{bid.pickupDate}</Text>
            </View>
          </View>
        </AppCard>

        {/* Previous Transactions from MySQL */}
        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Previous Transactions</Text>
          {previousTx.length > 0 ? (
            <View style={styles.txList}>
              {previousTx.map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View>
                    <Text style={styles.txCrop}>
                      {tx.cropName} - {tx.quantity} {tx.unit}
                    </Text>
                    <Text style={styles.txTime}>Pickup: {tx.pickupDate}</Text>
                  </View>
                  <Text style={styles.txAmount}>
                    ₹{tx.finalAmount.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noTxText}>
              No completed platform transactions recorded yet for this dealer.
            </Text>
          )}
        </AppCard>

        <View style={styles.footerRow}>
          <AppButton
            title="Back"
            variant="outline"
            onPress={() => navigation.goBack()}
            style={styles.halfBtn}
          />
          <AppButton
            title="Accept Bid"
            onPress={() =>
              navigation.navigate('BidAcceptance', { cropId, bidId })
            }
            style={styles.halfBtn}
          />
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
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray600,
  },
  scroll: {
    padding: 20,
    gap: 18,
    paddingBottom: 36,
  },
  card: {
    padding: 20,
    gap: 14,
  },
  dealerTop: {
    flexDirection: 'row',
    gap: 14,
  },
  dealerMeta: {
    flex: 1,
    gap: 6,
  },
  dealerName: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.gray900,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  ratingVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  purchasesText: {
    fontSize: 13,
    color: colors.blue600,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 14,
    color: colors.gray600,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfBtn: {
    flex: 1,
    paddingVertical: 14,
  },
  amountCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.green500,
    padding: 22,
    alignItems: 'center',
  },
  offeredLabel: {
    fontSize: 14,
    color: colors.gray600,
    marginBottom: 6,
  },
  offeredAmount: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.green600,
    marginBottom: 10,
  },
  aboveMinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aboveMinText: {
    fontSize: 13,
    color: colors.gray600,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  pickupTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  txList: {
    gap: 10,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.sm,
  },
  txCrop: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
  },
  txTime: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.green600,
  },
  noTxText: {
    fontSize: 14,
    color: colors.gray500,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
