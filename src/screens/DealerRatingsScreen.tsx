import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AlertTriangle, CheckCircle, Star, ThumbsUp } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppCard,
  AppHeader,
  ProgressBar,
} from '../components/ui';
import { RootStackParamList } from '../navigation/types';
import { api, DealerRatingsResponse } from '../services/api';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'DealerRatings'>;

export default function DealerRatingsScreen({ navigation, route }: Props) {
  const dealerId = route.params?.id || '4';
  const [data, setData] = useState<DealerRatingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);

  useEffect(() => {
    void api
      .getDealerRatings(dealerId)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [dealerId]);

  const toggleHelpful = async (reviewId: string) => {
    if (helpfulIds.includes(reviewId)) return;
    setHelpfulIds((prev) => [...prev, reviewId]);
    setData((prev) =>
      prev
        ? {
            ...prev,
            reviews: prev.reviews.map((r) =>
              r.id === reviewId
                ? { ...r, helpfulCount: r.helpfulCount + 1 }
                : r
            ),
          }
        : prev
    );
    await api.markReviewHelpful(reviewId).catch(() => {});
  };

  const dealer = data?.dealer;
  const ratingDistribution = data?.ratingDistribution ?? [];
  const reviews = data?.reviews ?? [];

  return (
    <View style={styles.container}>
      <AppHeader
        title="Dealer Reviews"
        variant="blue"
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.blue600} />
        </View>
      ) : !dealer ? (
        <View style={styles.loadingWrap}>
          <Text style={styles.purchases}>Dealer not found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Summary */}
          <AppCard style={styles.card}>
            <View style={styles.summaryTop}>
              <AppAvatar
                label={dealer.name}
                size={60}
                backgroundColor={colors.blue600}
              />
              <View style={styles.flex}>
                <View style={styles.nameRow}>
                  <Text style={styles.dealerName}>{dealer.name}</Text>
                  {dealer.verified ? (
                    <CheckCircle size={18} color={colors.green600} />
                  ) : null}
                </View>
                <Text style={styles.location}>{dealer.location}</Text>
                <View style={styles.ratingRow}>
                  <View style={styles.starsRow}>
                    <Star
                      size={18}
                      color={colors.yellow500}
                      fill={colors.yellow500}
                    />
                    <Text style={styles.ratingNum}>{dealer.rating}</Text>
                  </View>
                  <Text style={styles.purchases}>
                    {dealer.totalPurchases} purchases
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.badgesRow}>
              <AppBadge
                label={`Trust Score: ${dealer.trustScore}%`}
                variant="green"
              />
              {dealer.verified ? (
                <AppBadge label="Verified Dealer" variant="blue" />
              ) : null}
            </View>
          </AppCard>

          {/* Distribution */}
          <AppCard style={styles.card}>
            <Text style={styles.sectionTitle}>Rating Distribution</Text>
            <View style={styles.distList}>
              {ratingDistribution.map((dist) => (
                <View key={dist.stars} style={styles.distRow}>
                  <View style={styles.distLabel}>
                    <Text style={styles.distStars}>{dist.stars}</Text>
                    <Star
                      size={14}
                      color={colors.yellow500}
                      fill={colors.yellow500}
                    />
                  </View>
                  <View style={styles.flex}>
                    <ProgressBar
                      value={dist.percentage}
                      height={8}
                      fillColor={colors.blue600}
                    />
                  </View>
                  <Text style={styles.distCount}>{dist.count}</Text>
                </View>
              ))}
            </View>
          </AppCard>

          {/* Reviews */}
          <View style={styles.reviewsSection}>
            <Text style={styles.sectionTitle}>
              Recent Reviews ({reviews.length})
            </Text>
            {reviews.length === 0 ? (
              <AppCard style={styles.card}>
                <Text style={styles.purchases}>No reviews yet.</Text>
              </AppCard>
            ) : (
              reviews.map((review) => {
                const helpful = helpfulIds.includes(review.id);
                return (
                  <AppCard key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewTop}>
                      <View style={styles.reviewAuthorRow}>
                        <AppAvatar
                          label={review.farmerName}
                          size={40}
                          backgroundColor={colors.gray200}
                          textColor={colors.gray700}
                        />
                        <View>
                          <View style={styles.nameRow}>
                            <Text style={styles.reviewerName}>
                              {review.farmerName}
                            </Text>
                            {review.verified ? (
                              <AppBadge label="Verified" variant="green" />
                            ) : null}
                          </View>
                          <Text style={styles.reviewDate}>
                            {new Date(review.createdAt).toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.starsRow}>
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            color={colors.yellow500}
                            fill={colors.yellow500}
                          />
                        ))}
                      </View>
                    </View>
                    <Text style={styles.reviewComment}>{review.comment}</Text>
                    <TouchableOpacity
                      onPress={() => void toggleHelpful(review.id)}
                      style={styles.helpfulBtn}
                    >
                      <ThumbsUp
                        size={15}
                        color={helpful ? colors.green600 : colors.gray600}
                      />
                      <Text
                        style={[
                          styles.helpfulText,
                          helpful && {
                            color: colors.green600,
                            fontWeight: '600',
                          },
                        ]}
                      >
                        Helpful ({review.helpfulCount})
                      </Text>
                    </TouchableOpacity>
                  </AppCard>
                );
              })
            )}
          </View>

          {/* Scam Prevention */}
          <AppCard style={styles.warningCard}>
            <View style={styles.warningRow}>
              <AlertTriangle size={20} color={colors.yellow600} />
              <View style={styles.flex}>
                <Text style={styles.warningTitle}>Scam Prevention Tips</Text>
                <Text style={styles.warningItem}>
                  • Always verify dealer identity before transactions
                </Text>
                <Text style={styles.warningItem}>
                  • Use in-app communication for all discussions
                </Text>
                <Text style={styles.warningItem}>
                  • Report suspicious behavior immediately
                </Text>
              </View>
            </View>
          </AppCard>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  scroll: {
    padding: 20,
    gap: 18,
    paddingBottom: 36,
  },
  card: {
    padding: 18,
    gap: 14,
  },
  summaryTop: {
    flexDirection: 'row',
    gap: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dealerName: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.gray900,
  },
  location: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingNum: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.gray900,
  },
  purchases: {
    fontSize: 13,
    color: colors.gray600,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  distList: {
    gap: 10,
  },
  distRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  distLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 40,
  },
  distStars: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray900,
  },
  distCount: {
    width: 36,
    textAlign: 'right',
    fontSize: 13,
    color: colors.gray600,
  },
  reviewsSection: {
    gap: 12,
  },
  reviewCard: {
    padding: 16,
    gap: 10,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  reviewAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  reviewDate: {
    fontSize: 12,
    color: colors.gray500,
    marginTop: 2,
  },
  reviewComment: {
    fontSize: 14,
    color: colors.gray700,
    lineHeight: 20,
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  helpfulText: {
    fontSize: 13,
    color: colors.gray600,
  },
  warningCard: {
    borderWidth: 2,
    borderColor: colors.yellow200,
    backgroundColor: colors.yellow50,
    padding: 16,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.yellow900,
    marginBottom: 4,
  },
  warningItem: {
    fontSize: 13,
    color: colors.yellow800,
    lineHeight: 19,
  },
});
