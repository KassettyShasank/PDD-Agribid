import React, { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  Clock,
  DollarSign,
  Filter,
  LogOut,
  MapPin,
  Package,
  Search,
  Settings,
  Star,
  TrendingUp,
  User,
} from 'lucide-react-native';
import {
  AppBadge,
  AppCard,
  BottomNav,
  ImageWithFallback,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { cropImages } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { AnalyticsResponse, api } from '../services/api';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'DealerDashboard'>;

export default function DealerDashboard({ navigation }: Props) {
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
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyGradeA, setOnlyGradeA] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const loadDealerData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [statsRes] = await Promise.all([
        api.getAnalytics(user.id, 'dealer'),
        refreshCrops(),
        refreshNotifications(user.id),
      ]);
      setAnalytics(statsRes);
    } catch {
      // Keep current state
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadDealerData();
    }, [loadDealerData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDealerData();
    setRefreshing(false);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalPurchases = analytics?.summary.totalCount ?? 0;
  const totalSpent = analytics?.summary.totalAmount ?? 0;
  const avgRating = analytics?.summary.avgRating ?? user?.rating ?? 0;

  // Bids placed specifically by the logged-in dealer
  const myPlacedBids = useMemo(() => {
    if (!user?.id) return [];
    return crops.flatMap((crop) =>
      crop.bids
        .filter((b) => b.dealerId === user.id)
        .map((bid) => ({ crop, bid }))
    );
  }, [crops, user?.id]);

  const availableCrops = useMemo(() => {
    return crops.filter((crop) => {
      if (crop.status !== 'live') return false;
      if (onlyGradeA && !crop.qualityGrade.startsWith('A')) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          crop.name.toLowerCase().includes(q) ||
          crop.location.toLowerCase().includes(q) ||
          crop.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [crops, onlyGradeA, searchQuery]);

  const handleLogout = () => {
    logout();
    navigation.reset({ index: 0, routes: [{ name: 'Splash' }] });
  };

  const formatSpent = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    return `₹${amount.toLocaleString()}`;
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
              <Text style={styles.title}>
                {t('hello')}, {user?.name || t('dealer')}
              </Text>
              <Text style={styles.subtitle}>
                {t('dealerDashboardSub')}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Notifications')}
                style={styles.iconCircle}
              >
                <Bell size={20} color={colors.white} />
                {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
                style={styles.iconCircle}
              >
                <User size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsWrap}>
          <View style={styles.statsGrid}>
            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.green100 }]}>
                <Package size={18} color={colors.green600} />
              </View>
              <Text style={styles.statVal}>{totalPurchases}</Text>
              <Text style={styles.statLabel}>{t('purchases')}</Text>
            </AppCard>

            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.blue100 }]}>
                <DollarSign size={18} color={colors.blue600} />
              </View>
              <Text style={styles.statVal} numberOfLines={1} adjustsFontSizeToFit>
                {formatSpent(totalSpent)}
              </Text>
              <Text style={styles.statLabel}>{t('totalSpent')}</Text>
            </AppCard>

            <AppCard style={styles.statCard} elevation="md">
              <View style={[styles.statIcon, { backgroundColor: colors.yellow100 }]}>
                <Star size={18} color={colors.yellow600} />
              </View>
              <Text style={styles.statVal}>{avgRating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>{t('rating')}</Text>
            </AppCard>
          </View>
        </View>

        {/* My Placed Bids (strictly for this dealer) */}
        <View style={styles.myBidsSection}>
          <AppCard style={styles.myBidsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.myBidsTitle}>{t('myPlacedBids')}</Text>
              <AppBadge label={String(myPlacedBids.length)} variant="blue" />
            </View>
            {myPlacedBids.length === 0 ? (
              <View style={styles.emptyMyBids}>
                <Clock size={32} color={colors.gray400} />
                <Text style={styles.emptyText}>{t('noPlacedBids')}</Text>
              </View>
            ) : (
              <View style={styles.myBidsList}>
                {myPlacedBids.map(({ crop, bid }) => (
                  <TouchableOpacity
                    key={bid.id}
                    activeOpacity={0.85}
                    onPress={() =>
                      navigation.navigate('CropMarketplaceDetail', {
                        id: crop.id,
                      })
                    }
                    style={styles.myBidItem}
                  >
                    <View>
                      <Text style={styles.cropName}>
                        {crop.name} ({crop.quantity} {crop.unit})
                      </Text>
                      <Text style={styles.cropQty}>
                        Pickup: {bid.pickupDate} • {crop.status.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.myBidAmount}>
                      ₹{bid.amount.toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </AppCard>
        </View>

        {/* Search & Filter */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Search size={18} color={colors.gray400} />
            <TextInput
              placeholder={t('searchCrops')}
              placeholderTextColor={colors.gray400}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity
            onPress={() => setOnlyGradeA((prev) => !prev)}
            style={[
              styles.filterBtn,
              onlyGradeA && {
                borderColor: colors.blue600,
                backgroundColor: colors.blue50,
              },
            ]}
          >
            <Filter
              size={18}
              color={onlyGradeA ? colors.blue600 : colors.gray700}
            />
          </TouchableOpacity>
        </View>

        {/* Crop Marketplace */}
        <View style={styles.marketplace}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('availableCrops')}</Text>
            <AppBadge
              label={`${availableCrops.length} ${t('listings')}`}
              variant="secondary"
            />
          </View>

          {availableCrops.length === 0 ? (
            <AppCard style={styles.emptyCard}>
              <Package size={38} color={colors.gray400} />
              <Text style={styles.emptyText}>No matching crops available</Text>
            </AppCard>
          ) : (
            <View style={styles.list}>
              {availableCrops.map((crop) => {
                const imageUri =
                  crop.images[0] || cropImages[crop.name] || cropImages.Wheat;
                return (
                  <AppCard
                    key={crop.id}
                    onPress={() =>
                      navigation.navigate('CropMarketplaceDetail', {
                        id: crop.id,
                      })
                    }
                    style={styles.cropCard}
                  >
                    <View style={styles.cropRow}>
                      <ImageWithFallback
                        uri={imageUri}
                        style={styles.cropImage}
                      />
                      <View style={styles.cropInfo}>
                        <View style={styles.cropTop}>
                          <View>
                            <Text style={styles.cropName}>{crop.name}</Text>
                            <Text style={styles.cropQty}>
                              {crop.quantity} {crop.unit}
                            </Text>
                          </View>
                          <AppBadge
                            label={`Grade ${crop.qualityGrade}`}
                            variant="green"
                          />
                        </View>
                        <View style={styles.locRow}>
                          <MapPin size={14} color={colors.gray600} />
                          <Text style={styles.locText}>{crop.location}</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.minLabel}>
                            Min. Price:{' '}
                            <Text style={styles.minVal}>
                              ₹{crop.minPrice.toLocaleString()}
                            </Text>
                          </Text>
                          {crop.bids.length > 0 ? (
                            <Text style={styles.bidsCount}>
                              {crop.bids.length} bids placed
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  </AppCard>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav
        activeColor={colors.blue600}
        items={[
          {
            key: 'marketplace',
            label: t('marketplace'),
            active: true,
            icon: (c) => <Package size={22} color={c} />,
            onPress: () => {},
          },
          {
            key: 'performance',
            label: t('performance'),
            icon: (c) => <TrendingUp size={22} color={c} />,
            onPress: () =>
              navigation.navigate('Analytics', { variant: 'dealer' }),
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
    backgroundColor: colors.blue600,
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  subtitle: {
    fontSize: 13,
    color: colors.blue100,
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
    backgroundColor: colors.blue500,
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
    borderColor: colors.blue600,
  },
  statsWrap: {
    paddingHorizontal: 20,
    marginTop: -46,
    marginBottom: 18,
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
    fontSize: 19,
    fontWeight: '700',
    color: colors.gray900,
  },
  statLabel: {
    fontSize: 11,
    color: colors.gray600,
    marginTop: 2,
  },
  myBidsSection: {
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  myBidsCard: {
    padding: 16,
  },
  myBidsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray900,
  },
  emptyMyBids: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  myBidsList: {
    gap: 10,
  },
  myBidItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: radii.md,
  },
  myBidAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.blue600,
  },
  searchSection: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    paddingHorizontal: 12,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.gray900,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marketplace: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.gray900,
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 15,
    color: colors.gray600,
  },
  list: {
    gap: 14,
  },
  cropCard: {
    padding: 0,
    overflow: 'hidden',
  },
  cropRow: {
    flexDirection: 'row',
  },
  cropImage: {
    width: 96,
    minHeight: 110,
    backgroundColor: colors.gray100,
  },
  cropInfo: {
    flex: 1,
    padding: 14,
    gap: 6,
  },
  cropTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cropName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
  },
  cropQty: {
    fontSize: 13,
    color: colors.gray600,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locText: {
    fontSize: 13,
    color: colors.gray600,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  minLabel: {
    fontSize: 13,
    color: colors.gray600,
  },
  minVal: {
    fontWeight: '700',
    color: colors.gray900,
  },
  bidsCount: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.blue600,
  },
});
