import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Calendar,
  DollarSign,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native';
import {
  AppBadge,
  AppCard,
  AppHeader,
  SimpleLineChart,
} from '../components/ui';
import { RootStackParamList } from '../navigation/types';
import { api, MarketInsightsResponse } from '../services/api';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AIMarketInsights'>;

export default function AIMarketInsightsScreen({ navigation }: Props) {
  const [insights, setInsights] = useState<MarketInsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .getMarketInsights()
      .then((res) => setInsights(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const days = insights?.days ?? [];
  const series = insights?.series ?? [];
  const trending = insights?.trending ?? [];
  const highDemand = insights?.highDemand ?? [];

  return (
    <View style={styles.container}>
      <AppHeader
        title="AI Market Insights"
        subtitle="Live market prices from MySQL"
        variant="purple"
        onBack={() => navigation.goBack()}
        rightSlot={<Sparkles size={22} color={colors.white} />}
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.purple600} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Trending Crops */}
          <AppCard style={styles.greenBorderCard}>
            <View style={styles.cardHeader}>
              <TrendingUp size={20} color={colors.green600} />
              <Text style={styles.cardTitle}>Trending Crops</Text>
            </View>
            <View style={styles.listGap}>
              {trending.map((item) => {
                const positive = item.demandPct >= 0;
                return (
                  <View
                    key={item.cropName}
                    style={[
                      styles.trendRow,
                      {
                        backgroundColor: positive
                          ? colors.green50
                          : colors.blue50,
                      },
                    ]}
                  >
                    <View>
                      <Text style={styles.cropName}>{item.cropName}</Text>
                      <Text style={styles.cropSub}>
                        {positive ? 'Rising demand' : 'Softening demand'}
                      </Text>
                    </View>
                    <View style={styles.rightCol}>
                      <AppBadge
                        label={`${positive ? '+' : ''}${item.demandPct}%`}
                        variant={positive ? 'greenSolid' : 'blueSolid'}
                      />
                      <Text style={styles.priceText}>
                        ₹{item.latestPrice}/kg
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </AppCard>

          {/* Price Trends Chart */}
          <AppCard style={styles.card}>
            <Text style={styles.cardTitle}>Price Trends</Text>
            {days.length > 0 && series.length > 0 ? (
              <>
                <SimpleLineChart labels={days} series={series} />
                <View style={styles.legendRow}>
                  {series.map((s) => (
                    <View key={s.key} style={styles.legendItem}>
                      <View
                        style={[styles.legendDot, { backgroundColor: s.color }]}
                      />
                      <Text style={styles.legendText}>{s.label}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <Text style={styles.cropSub}>No price history available.</Text>
            )}
          </AppCard>

          {/* Best Time to Sell */}
          <LinearGradient
            colors={[colors.purple50, colors.pink50]}
            style={styles.bestTimeCard}
          >
            <View style={styles.cardHeader}>
              <Calendar size={20} color={colors.purple600} />
              <Text style={styles.cardTitle}>Best Time to Sell</Text>
            </View>
            <View style={styles.listGap}>
              {trending.slice(0, 2).map((item) => {
                const sellNow = item.demandPct >= 10;
                return (
                  <View key={item.cropName} style={styles.adviceRow}>
                    <View
                      style={[
                        styles.adviceIcon,
                        {
                          backgroundColor: sellNow
                            ? colors.green100
                            : colors.yellow100,
                        },
                      ]}
                    >
                      {sellNow ? (
                        <TrendingUp size={18} color={colors.green600} />
                      ) : (
                        <Calendar size={18} color={colors.yellow600} />
                      )}
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.cropName}>
                        {item.cropName} - {sellNow ? 'Sell Now' : 'Monitor Price'}
                      </Text>
                      <Text style={styles.cropSub}>
                        Current ₹{item.latestPrice}/kg with {item.demandPct >= 0 ? '+' : ''}
                        {item.demandPct}% demand trend.
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </LinearGradient>

          {/* 7-Day Forecast */}
          <AppCard style={styles.card}>
            <View style={styles.cardHeader}>
              <DollarSign size={20} color={colors.green600} />
              <Text style={styles.cardTitle}>Price Forecast</Text>
            </View>
            <View style={styles.listGap}>
              {trending.map((item) => {
                const up = item.forecastPrice >= item.latestPrice;
                return (
                  <View key={item.cropName} style={styles.forecastRow}>
                    <Text style={styles.cropName}>{item.cropName}</Text>
                    <View style={styles.forecastRight}>
                      <Text style={styles.cropSub}>₹{item.latestPrice}/kg</Text>
                      {up ? (
                        <TrendingUp size={15} color={colors.green600} />
                      ) : (
                        <TrendingDown size={15} color={colors.red600} />
                      )}
                      <Text
                        style={up ? styles.forecastUp : styles.forecastDown}
                      >
                        ₹{item.forecastPrice}/kg
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </AppCard>

          {/* High Demand Products from live crops */}
          <AppCard style={styles.card}>
            <Text style={styles.cardTitle}>Live Marketplace Demand</Text>
            <View style={styles.listGap}>
              {highDemand.map((product, index) => (
                <View key={product.name} style={styles.demandRow}>
                  <View style={styles.demandRank}>
                    <Text style={styles.demandRankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.cropName}>{product.name}</Text>
                    <Text style={styles.cropSub}>
                      {product.bidCount} active bids
                    </Text>
                  </View>
                  <AppBadge label="Live" variant="secondary" />
                </View>
              ))}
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
  greenBorderCard: {
    borderWidth: 2,
    borderColor: colors.green200,
    padding: 16,
    gap: 12,
  },
  card: {
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  listGap: {
    gap: 10,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: radii.md,
  },
  cropName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
  },
  cropSub: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  priceText: {
    fontSize: 13,
    color: colors.gray600,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 13,
    color: colors.gray700,
  },
  bestTimeCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.purple200,
    padding: 16,
    gap: 12,
  },
  adviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: radii.md,
  },
  adviceIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.sm,
  },
  forecastRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  forecastUp: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.green600,
  },
  forecastDown: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.red600,
  },
  demandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.sm,
  },
  demandRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.purple600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demandRankText: {
    color: colors.white,
    fontWeight: '700',
  },
});
