import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DollarSign, Package, Star, TrendingUp } from 'lucide-react-native';
import {
  AppCard,
  AppHeader,
  SimpleBarChart,
  SimpleLineChart,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { AnalyticsResponse, api } from '../services/api';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Analytics'>;

export default function AnalyticsScreen({ navigation, route }: Props) {
  const { user } = useApp();
  const variant = route.params?.variant || 'farmer';
  const isDealer = variant === 'dealer';
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    void api
      .getAnalytics(user.id, variant)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id, variant]);

  const summary = data?.summary;
  const monthlyEarnings = data?.monthlyEarnings ?? [];
  const salesTrend = data?.salesTrend ?? [];
  const bestSellingCrops = data?.bestSellingCrops ?? [];

  return (
    <View style={styles.container}>
      <AppHeader
        title="Analytics Dashboard"
        subtitle="Your live performance from MySQL"
        variant={isDealer ? 'blue' : 'green'}
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.green600} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Stats 2x2 Grid */}
          <View style={styles.grid}>
            <AppCard style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={[styles.iconCircle, { backgroundColor: colors.green100 }]}>
                  <DollarSign size={18} color={colors.green600} />
                </View>
              </View>
              <Text style={styles.statVal}>
                ₹{(summary?.totalAmount ?? 0).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>
                {isDealer ? 'Total Spent' : 'Total Earnings'}
              </Text>
            </AppCard>

            <AppCard style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={[styles.iconCircle, { backgroundColor: colors.blue100 }]}>
                  <Package size={18} color={colors.blue600} />
                </View>
              </View>
              <Text style={styles.statVal}>{summary?.totalCount ?? 0}</Text>
              <Text style={styles.statLabel}>
                {isDealer ? 'Total Purchases' : 'Total Sales'}
              </Text>
            </AppCard>

            <AppCard style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={[styles.iconCircle, { backgroundColor: colors.yellow100 }]}>
                  <Star size={18} color={colors.yellow600} />
                </View>
              </View>
              <Text style={styles.statVal}>
                {(summary?.avgRating ?? 0).toFixed(1)}
              </Text>
              <Text style={styles.statLabel}>Average Rating</Text>
            </AppCard>

            <AppCard style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={[styles.iconCircle, { backgroundColor: colors.purple100 }]}>
                  <TrendingUp size={18} color={colors.purple600} />
                </View>
              </View>
              <Text style={styles.statVal} numberOfLines={1}>
                {summary?.bestSellingCrop || '—'}
              </Text>
              <Text style={styles.statLabel}>Top Crop</Text>
            </AppCard>
          </View>

          {/* Monthly Earnings Bar Chart */}
          <AppCard style={styles.chartCard}>
            <Text style={styles.cardTitle}>
              {isDealer ? 'Monthly Spend' : 'Monthly Earnings'}
            </Text>
            {monthlyEarnings.length > 0 ? (
              <SimpleBarChart data={monthlyEarnings} barColor={colors.green600} />
            ) : (
              <Text style={styles.emptyText}>
                No completed transactions yet to chart.
              </Text>
            )}
          </AppCard>

          {/* Sales Trend Line Chart */}
          <AppCard style={styles.chartCard}>
            <Text style={styles.cardTitle}>Transaction Trend</Text>
            {salesTrend.length > 0 ? (
              <SimpleLineChart
                labels={salesTrend.map((s) => s.label)}
                series={[
                  {
                    key: 'sales',
                    color: colors.blue600,
                    values: salesTrend.map((s) => s.value),
                  },
                ]}
              />
            ) : (
              <Text style={styles.emptyText}>
                Completed deals will populate your trend chart.
              </Text>
            )}
          </AppCard>

          {/* Best Selling Crops */}
          <AppCard style={styles.chartCard}>
            <Text style={styles.cardTitle}>Top Crops</Text>
            {bestSellingCrops.length > 0 ? (
              <View style={styles.cropsList}>
                {bestSellingCrops.map((crop, index) => (
                  <View key={crop.name} style={styles.cropRow}>
                    <View style={styles.cropLeft}>
                      <View style={styles.rankBadge}>
                        <Text style={styles.rankText}>{index + 1}</Text>
                      </View>
                      <View>
                        <Text style={styles.cropName}>{crop.name}</Text>
                        <Text style={styles.cropSales}>{crop.sales} deals</Text>
                      </View>
                    </View>
                    <Text style={styles.cropEarnings}>
                      ₹{crop.earnings.toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No crop transactions yet.</Text>
            )}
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
  scroll: {
    padding: 20,
    gap: 18,
    paddingBottom: 36,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    padding: 14,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statVal: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray900,
  },
  statLabel: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
  },
  chartCard: {
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray500,
    paddingVertical: 12,
  },
  cropsList: {
    gap: 10,
  },
  cropRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: 10,
  },
  cropLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  cropName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
  },
  cropSales: {
    fontSize: 13,
    color: colors.gray600,
  },
  cropEarnings: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.green600,
  },
});
