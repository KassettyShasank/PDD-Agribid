import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  Clock,
  DollarSign,
  LogOut,
  Package,
  Plus,
  Settings,
  Sparkles,
  Sprout,
  Star,
  TrendingUp,
  User,
} from 'lucide-react-native';
import { AppBadge, AppButton, AppCard, BottomNav } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { AnalyticsResponse, api } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'FarmerDashboard'>;

export default function FarmerDashboard({ navigation }: Props) {
  const {
    user,
    logout,
    crops,
    refreshCrops,
    notifications,
    refreshNotifications,
    t,
  } = useApp();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [statsRes] = await Promise.all([
        api.getAnalytics(user.id, 'farmer'),
        refreshCrops(),
        refreshNotifications(user.id),
      ]);
      setAnalytics(statsRes);
    } catch {
      // Keep existing state if backend unreachable
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  // Only show crops belonging to the logged-in farmer
  const myCrops = user?.id
    ? crops.filter((crop) => crop.farmerId === user.id)
    : [];
  const activeBids = myCrops.filter(
    (crop) => crop.status === 'live' && crop.bids.length > 0
  );
  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalEarnings = analytics?.summary.totalAmount ?? 0;
  const totalSales = analytics?.summary.totalCount ?? 0;
  const recentSales = analytics?.recentSales ?? [];
  const recommendations = analytics?.recommendations ?? [];

  const handleLogout = () => {
    logout();
    navigation.reset({ index: 0, routes: [{ name: 'Splash' }] });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top, 16) + 12 },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.greeting}>{t('hello')}, {user?.name || t('farmer')}</Text>
              <Text style={styles.welcomeSub}>{t('welcomeBackAgribid')}</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Notifications')}
                style={styles.iconCircle}
                activeOpacity={0.8}
              >
                <Bell size={20} color={colors.white} />
                {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
                style={styles.iconCircle}
                activeOpacity={0.8}
              >
                <User size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsWrap}>
          <View style={styles.statsGrid}>
            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.green100 }]}>
                <DollarSign size={18} color={colors.green600} />
              </View>
              <Text style={styles.statVal} numberOfLines={1} adjustsFontSizeToFit>
                ₹{totalEarnings.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>{t('totalEarnings')}</Text>
            </AppCard>

            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.blue100 }]}>
                <Package size={18} color={colors.blue600} />
              </View>
              <Text style={styles.statVal}>{activeBids.length}</Text>
              <Text style={styles.statLabel}>{t('activeBids')}</Text>
            </AppCard>

            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.purple100 }]}>
                <TrendingUp size={18} color={colors.purple600} />
              </View>
              <Text style={styles.statVal}>{totalSales}</Text>
              <Text style={styles.statLabel}>{t('sales')}</Text>
            </AppCard>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.body}>
          <AppButton
            title={t('addNewCrop')}
            onPress={() => navigation.navigate('AddCrop')}
            leftIcon={<Plus size={22} color={colors.white} />}
            style={styles.addCropBtn}
            textStyle={styles.addCropBtnText}
          />

          {/* My Listed Crops */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>{t('myListedCrops')}</Text>
              <AppBadge label={String(myCrops.length)} variant="secondary" />
            </View>

            {myCrops.length > 0 ? (
              <View style={styles.listGap}>
                {myCrops.map((crop) => (
                  <TouchableOpacity
                    key={crop.id}
                    activeOpacity={0.85}
                    onPress={() =>
                      navigation.navigate('LiveBidding', { id: crop.id })
                    }
                    style={styles.bidItem}
                  >
                    <View style={styles.bidItemTop}>
                      <View>
                        <Text style={styles.cropName}>{crop.name}</Text>
                        <Text style={styles.cropQty}>
                          {crop.quantity} {crop.unit} • Min ₹
                          {crop.minPrice.toLocaleString()}
                        </Text>
                      </View>
                      <AppBadge
                        label={`${crop.bids.length} bids`}
                        variant={crop.bids.length > 0 ? 'green' : 'secondary'}
                      />
                    </View>
                    <View style={styles.bidHighestRow}>
                      <Sprout size={14} color={colors.green600} />
                      <Text style={styles.cropQty}>
                        Grade {crop.qualityGrade} • Status: {crop.status.toUpperCase()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <Sprout size={40} color={colors.gray400} />
                <Text style={styles.emptyTitle}>{t('noCropsYet')}</Text>
                <Text style={styles.emptySub}>
                  Tap "Add New Crop" above to list your harvest
                </Text>
              </View>
            )}
          </AppCard>

          {/* Active Bids on Farmer's Crops */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>{t('activeBids')}</Text>
              <AppBadge label={String(activeBids.length)} variant="secondary" />
            </View>

            {activeBids.length > 0 ? (
              <View style={styles.listGap}>
                {activeBids.map((crop) => {
                  const highest = Math.max(...crop.bids.map((b) => b.amount));
                  return (
                    <TouchableOpacity
                      key={crop.id}
                      activeOpacity={0.85}
                      onPress={() =>
                        navigation.navigate('LiveBidding', { id: crop.id })
                      }
                      style={styles.bidItem}
                    >
                      <View style={styles.bidItemTop}>
                        <View>
                          <Text style={styles.cropName}>{crop.name}</Text>
                          <Text style={styles.cropQty}>
                            {crop.quantity} {crop.unit}
                          </Text>
                        </View>
                        <AppBadge
                          label={`${crop.bids.length} bids`}
                          variant="green"
                        />
                      </View>
                      <View style={styles.bidHighestRow}>
                        <Star
                          size={15}
                          color={colors.yellow500}
                          fill={colors.yellow500}
                        />
                        <Text style={styles.bidHighestText}>
                          Highest: ₹{highest.toLocaleString()}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <Clock size={40} color={colors.gray400} />
                <Text style={styles.emptyTitle}>{t('noActiveBids')}</Text>
                <Text style={styles.emptySub}>
                  Bids placed by dealers on your crops will appear here
                </Text>
              </View>
            )}
          </AppCard>

          {/* Recent Sales */}
          <AppCard style={styles.sectionCard}>
            <Text style={[styles.cardTitle, { marginBottom: 14 }]}>
              {t('recentSales')}
            </Text>
            {recentSales.length > 0 ? (
              <View style={styles.listGap}>
                {recentSales.map((sale) => (
                  <View key={sale.id} style={styles.saleRow}>
                    <View>
                      <Text style={styles.cropName}>
                        {sale.cropName} - {sale.quantity} {sale.unit}
                      </Text>
                      <Text style={styles.cropQty}>
                        Sold to {sale.buyerName}
                      </Text>
                    </View>
                    <Text style={styles.saleAmount}>
                      ₹{sale.finalAmount.toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <Package size={36} color={colors.gray400} />
                <Text style={styles.emptyTitle}>{t('noCompletedSales')}</Text>
                <Text style={styles.emptySub}>
                  Accepted bids will appear here
                </Text>
              </View>
            )}
          </AppCard>

          {/* Market Insights Link */}
          <LinearGradient
            colors={[colors.purple50, colors.pink50]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.aiCard, shadows.sm]}
          >
            <View style={styles.aiHeader}>
              <Sparkles size={20} color={colors.purple900} />
              <Text style={styles.aiTitle}>{t('marketPriceTrends')}</Text>
            </View>

            <View style={styles.aiItems}>
              {recommendations.map((rec, idx) => (
                <View key={rec.cropName} style={styles.aiItem}>
                  {idx === 0 ? (
                    <TrendingUp
                      size={18}
                      color={colors.green600}
                      style={styles.aiItemIcon}
                    />
                  ) : (
                    <Package
                      size={18}
                      color={colors.blue600}
                      style={styles.aiItemIcon}
                    />
                  )}
                  <View style={styles.aiItemText}>
                    <Text style={styles.aiItemTitle}>
                      {rec.cropName} — ₹{rec.currentPrice}/kg
                    </Text>
                    <Text style={styles.aiItemDesc}>
                      Market demand trend: {rec.demandPct >= 0 ? '+' : ''}
                      {rec.demandPct}%
                    </Text>
                  </View>
                </View>
              ))}

              <AppButton
                title={t('viewFullInsights')}
                variant="outline"
                onPress={() => navigation.navigate('AIMarketInsights')}
                style={styles.insightsBtn}
                textStyle={styles.insightsBtnText}
              />
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      <BottomNav
        activeColor={colors.green600}
        items={[
          {
            key: 'home',
            label: t('home'),
            active: true,
            icon: (c) => <Package size={22} color={c} />,
            onPress: () => {},
          },
          {
            key: 'analytics',
            label: t('analytics'),
            icon: (c) => <TrendingUp size={22} color={c} />,
            onPress: () =>
              navigation.navigate('Analytics', { variant: 'farmer' }),
          },
          {
            key: 'settings',
            label: t('settings'),
            icon: (c) => <Settings size={22} color={c} />,
            onPress: () => navigation.navigate('Settings'),
          },
          {
            key: 'logout',
            label: t('logout'),
            danger: true,
            icon: (c) => <LogOut size={22} color={c} />,
            onPress: handleLogout,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  flex: { flex: 1 },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    backgroundColor: colors.green600,
    paddingHorizontal: 20,
    paddingBottom: 72,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  welcomeSub: {
    fontSize: 14,
    color: colors.green100,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.green500,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.red500,
    borderWidth: 2,
    borderColor: colors.green600,
  },
  statsWrap: {
    paddingHorizontal: 20,
    marginTop: -46,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 0,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
  },
  statLabel: {
    fontSize: 11,
    color: colors.gray600,
    marginTop: 2,
    textAlign: 'center',
  },
  body: {
    paddingHorizontal: 20,
    gap: 18,
  },
  addCropBtn: {
    paddingVertical: 17,
  },
  addCropBtnText: {
    fontSize: 17,
  },
  aiCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.purple200,
    padding: 16,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  aiTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.purple900,
  },
  aiItems: {
    gap: 10,
  },
  aiItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: radii.sm,
  },
  aiItemIcon: {
    marginTop: 2,
  },
  aiItemText: {
    flex: 1,
  },
  aiItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  aiItemDesc: {
    fontSize: 12,
    color: colors.gray600,
    marginTop: 2,
  },
  insightsBtn: {
    borderColor: colors.purple300,
    backgroundColor: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    paddingVertical: 12,
  },
  insightsBtnText: {
    color: colors.purple700,
    fontSize: 14,
  },
  sectionCard: {
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
  },
  listGap: {
    gap: 10,
  },
  bidItem: {
    backgroundColor: colors.gray50,
    borderRadius: radii.md,
    padding: 14,
  },
  bidItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cropName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
  },
  cropQty: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
  },
  bidHighestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bidHighestText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyTitle: {
    fontSize: 15,
    color: colors.gray600,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: colors.gray500,
    marginTop: 4,
    textAlign: 'center',
  },
  saleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    borderRadius: radii.md,
    padding: 12,
  },
  saleAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.green600,
  },
});
