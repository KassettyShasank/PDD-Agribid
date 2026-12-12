import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, Edit3, PauseCircle, PlayCircle, Star, TrendingUp } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LiveBidding'>;

export default function LiveBiddingScreen({ navigation, route }: Props) {
  const { id } = route.params;
  const { crops, updateCrop, t } = useApp();
  const crop = crops.find((c) => c.id === id);
  const initialSeconds = crop?.biddingEndsAt
    ? Math.max(
        0,
        Math.floor(
          (new Date(crop.biddingEndsAt).getTime() - Date.now()) / 1000
        )
      )
    : 0;
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [newMinPrice, setNewMinPrice] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const sortedBids = crop ? [...crop.bids].sort((a, b) => b.amount - a.amount) : [];
  const highestBid = sortedBids[0];

  const handleOpenPriceModal = () => {
    if (!crop) return;
    setNewMinPrice(String(crop.minPrice));
    setShowPriceModal(true);
  };

  const handleSaveMinPrice = async () => {
    if (!crop) return;
    const parsed = parseInt(newMinPrice.trim(), 10);
    if (!parsed || parsed <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid minimum price.');
      return;
    }
    setSavingAction(true);
    try {
      await updateCrop(crop.id, { minPrice: parsed });
      setShowPriceModal(false);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to update price');
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!crop || (crop.status !== 'live' && crop.status !== 'draft')) return;
    const nextStatus = crop.status === 'live' ? 'draft' : 'live';
    setSavingAction(true);
    try {
      await updateCrop(crop.id, { status: nextStatus });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to update listing status');
    } finally {
      setSavingAction(false);
    }
  };

  useEffect(() => {
    setTimeLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!crop) {
    return (
      <View style={styles.container}>
        <AppHeader title="Live Bidding" onBack={() => navigation.goBack()} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.gray600 }}>No crop listing found.</Text>
        </View>
      </View>
    );
  }

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('liveBidding')}
        subtitle={`${crop.name} - ${crop.quantity} ${crop.unit}`}
        onBack={() => navigation.goBack()}
        bottomSlot={
          <View style={styles.timerBox}>
            <View style={styles.timerLeft}>
              <Clock size={20} color={colors.white} />
              <Text style={styles.timerLabel}>{t('timeRemaining')}</Text>
            </View>
            <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard style={styles.manageCard}>
          <View style={styles.manageTopRow}>
            <View>
              <Text style={styles.manageLabel}>{t('minPrice')}</Text>
              <Text style={styles.managePrice}>₹{crop.minPrice.toLocaleString()}</Text>
            </View>
            <AppBadge
              label={crop.status.toUpperCase()}
              variant={crop.status === 'live' ? 'green' : 'secondary'}
            />
          </View>
          {crop.status === 'live' || crop.status === 'draft' ? (
            <View style={styles.manageActions}>
              <TouchableOpacity
                onPress={handleOpenPriceModal}
                style={styles.manageBtn}
                disabled={savingAction}
              >
                <Edit3 size={15} color={colors.green700} />
                <Text style={styles.manageBtnText}>{t('editMinPrice')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleToggleStatus}
                style={[styles.manageBtn, styles.manageBtnSecondary]}
                disabled={savingAction}
              >
                {crop.status === 'live' ? (
                  <PauseCircle size={15} color={colors.gray700} />
                ) : (
                  <PlayCircle size={15} color={colors.green700} />
                )}
                <Text style={styles.manageBtnSecondaryText}>
                  {crop.status === 'live' ? t('pauseListing') : t('reopenListing')}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </AppCard>
        {/* Highest Bid Card */}
        {highestBid ? (
          <LinearGradient
            colors={[colors.green50, colors.emerald50]}
            style={styles.highestCard}
          >
            <View style={styles.highestHeader}>
              <TrendingUp size={22} color={colors.green600} />
              <Text style={styles.highestTitle}>{t('highestBid')}</Text>
            </View>

            <View style={styles.highestRow}>
              <View style={styles.dealerRow}>
                <AppAvatar label={highestBid.dealerName} size={48} />
                <View>
                  <Text style={styles.dealerName}>{highestBid.dealerName}</Text>
                  <View style={styles.ratingRow}>
                    <Star
                      size={14}
                      color={colors.yellow500}
                      fill={colors.yellow500}
                    />
                    <Text style={styles.ratingText}>
                      {highestBid.dealerRating}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.amountCol}>
                <Text style={styles.highestAmount}>
                  ₹{highestBid.amount.toLocaleString()}
                </Text>
                <Text style={styles.highestSub}>Highest offer</Text>
              </View>
            </View>

            <View style={styles.highestActions}>
              <AppButton
                title={t('viewDetails')}
                onPress={() =>
                  navigation.navigate('BidDetails', {
                    cropId: crop.id,
                    bidId: highestBid.id,
                  })
                }
                style={styles.actionBtn}
              />
              <AppButton
                title={t('acceptBid')}
                variant="blue"
                onPress={() =>
                  navigation.navigate('BidAcceptance', {
                    cropId: crop.id,
                    bidId: highestBid.id,
                  })
                }
                style={styles.actionBtn}
              />
            </View>
          </LinearGradient>
        ) : null}

        {/* All Bids */}
        <View>
          <View style={styles.allBidsHeader}>
            <Text style={styles.sectionTitle}>
              {t('allBids')} ({sortedBids.length})
            </Text>
            <AppBadge
              label={`${sortedBids.length} dealers interested`}
              variant="secondary"
            />
          </View>

          <View style={styles.bidsList}>
            {sortedBids.length === 0 ? (
              <AppCard style={styles.bidCard}>
                <Text style={styles.bidMeta}>
                  No dealer bids yet. Dealers can bid on your live listing.
                </Text>
              </AppCard>
            ) : (
              sortedBids.map((bid, index) => (
                <AppCard
                  key={bid.id}
                  style={
                    index === 0
                      ? { ...styles.bidCard, ...styles.topBidBorder }
                      : styles.bidCard
                  }
                >
                  <View style={styles.bidRow}>
                    <View style={styles.dealerRow}>
                      <AppAvatar
                        label={bid.dealerName}
                        size={40}
                        backgroundColor={colors.gray200}
                        textColor={colors.gray700}
                      />
                      <View>
                        <Text style={styles.bidDealerName}>{bid.dealerName}</Text>
                        <View style={styles.ratingRow}>
                          <Star
                            size={12}
                            color={colors.yellow500}
                            fill={colors.yellow500}
                          />
                          <Text style={styles.bidMeta}>{bid.dealerRating}</Text>
                          <Text style={styles.bidMeta}>•</Text>
                          <Text style={styles.bidMeta}>
                            Trust: {bid.trustScore}%
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.amountCol}>
                      <Text style={styles.bidAmount}>
                        ₹{bid.amount.toLocaleString()}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          navigation.navigate('BidDetails', {
                            cropId: crop.id,
                            bidId: bid.id,
                          })
                        }
                      >
                        <Text style={styles.viewDetailsLink}>{t('viewDetails')}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </AppCard>
              ))
            )}
          </View>
        </View>

        {/* AI Recommendation */}
        {highestBid ? (
          <LinearGradient
            colors={[colors.purple50, colors.pink50]}
            style={styles.aiCard}
          >
            <View style={styles.aiRow}>
              <View style={styles.aiIconCircle}>
                <TrendingUp size={20} color={colors.white} />
              </View>
              <View style={styles.aiContent}>
                <Text style={styles.aiTitle}>AI Recommendation</Text>
                <Text style={styles.aiDesc}>
                  {highestBid.dealerName} offers the best combination of price (₹
                  {highestBid.amount.toLocaleString()}), rating (
                  {highestBid.dealerRating}★) and trust score (
                  {highestBid.trustScore}%). Recommended dealer to sell to.
                </Text>
              </View>
            </View>
          </LinearGradient>
        ) : null}
      </ScrollView>

      <Modal
        visible={showPriceModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPriceModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowPriceModal(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>{t('editMinPrice')}</Text>
            <AppInput
              label={t('minPrice')}
              keyboardType="numeric"
              value={newMinPrice}
              onChangeText={setNewMinPrice}
              placeholder="₹"
            />
            <View style={styles.modalActions}>
              <AppButton
                title={t('cancel')}
                variant="outline"
                onPress={() => setShowPriceModal(false)}
                style={styles.actionBtn}
              />
              <AppButton
                title={t('save')}
                loading={savingAction}
                onPress={handleSaveMinPrice}
                style={styles.actionBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  timerBox: {
    backgroundColor: colors.green500,
    borderRadius: radii.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerLabel: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  timerValue: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  scroll: {
    padding: 20,
    gap: 20,
    paddingBottom: 36,
  },
  highestCard: {
    borderRadius: radii.lg,
    borderWidth: 3,
    borderColor: colors.green500,
    padding: 20,
  },
  highestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  highestTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.green900,
  },
  highestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dealerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  dealerName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 13,
    color: colors.gray600,
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  highestAmount: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.green600,
  },
  highestSub: {
    fontSize: 12,
    color: colors.gray600,
  },
  highestActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.green200,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
  },
  allBidsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  bidsList: {
    gap: 10,
  },
  bidCard: {
    padding: 14,
  },
  topBidBorder: {
    borderWidth: 2,
    borderColor: colors.green300,
  },
  bidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidDealerName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
  },
  bidMeta: {
    fontSize: 13,
    color: colors.gray600,
  },
  bidAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
  },
  viewDetailsLink: {
    fontSize: 13,
    color: colors.green600,
    fontWeight: '600',
    marginTop: 2,
  },
  aiCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.purple200,
    padding: 16,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  aiIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.purple600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiContent: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.purple900,
    marginBottom: 4,
  },
  aiDesc: {
    fontSize: 13,
    color: colors.purple700,
    lineHeight: 19,
  },
  manageCard: {
    padding: 14,
    gap: 12,
  },
  manageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  manageLabel: {
    fontSize: 12,
    color: colors.gray600,
  },
  managePrice: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.gray900,
  },
  manageActions: {
    flexDirection: 'row',
    gap: 10,
  },
  manageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.green50,
    borderWidth: 1,
    borderColor: colors.green200,
  },
  manageBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.green700,
  },
  manageBtnSecondary: {
    backgroundColor: colors.gray50,
    borderColor: colors.gray200,
  },
  manageBtnSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray700,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: 20,
    gap: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
