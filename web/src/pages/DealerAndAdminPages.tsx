import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  DollarSign,
  Filter,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  ImageWithFallback,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { AnalyticsResponse, api } from '../services/api';
import { cropImages } from '../types';

export function DealerDashboardPage() {
  const { user, crops, refreshCrops, refreshNotifications, t } = useApp();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyGradeA, setOnlyGradeA] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [stats] = await Promise.all([
        api.getAnalytics(user.id, 'dealer'),
        refreshCrops(),
        refreshNotifications(user.id),
      ]);
      setAnalytics(stats);
    } catch {
      // ignore transient errors
    }
  }, [user?.id, refreshCrops, refreshNotifications]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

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

  const totalPurchases = analytics?.summary.totalCount ?? 0;
  const totalSpent = analytics?.summary.totalAmount ?? 0;
  const avgRating = analytics?.summary.avgRating ?? user?.rating ?? 0;

  return (
    <AppShell
      title={`${t('hello')}, ${user?.name || t('dealer')}`}
      subtitle={t('dealerDashboardSub')}
      accent="blue"
      rightSlot={
        <button
          onClick={handleRefresh}
          className="rounded-xl bg-white/15 p-2 hover:bg-white/25 transition"
          title="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      }
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-600">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {totalPurchases}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {t('purchases')}
              </div>
            </div>
          </AppCard>

          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                ₹{totalSpent.toLocaleString()}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {t('totalSpent')}
              </div>
            </div>
          </AppCard>

          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Star className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {avgRating.toFixed(1)}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {t('rating')}
              </div>
            </div>
          </AppCard>
        </div>

        {/* My Placed Bids */}
        <AppCard className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {t('myPlacedBids')}
            </h2>
            <AppBadge label={String(myPlacedBids.length)} variant="blue" />
          </div>

          {myPlacedBids.length === 0 ? (
            <div className="py-6 text-center space-y-1">
              <Clock className="mx-auto h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-500">{t('noPlacedBids')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {myPlacedBids.map(({ crop, bid }) => (
                <button
                  key={bid.id}
                  onClick={() => navigate(`/crop-marketplace/${crop.id}`)}
                  className="text-left flex items-center justify-between rounded-2xl border border-blue-200 bg-blue-50/40 p-4 hover:bg-blue-50 transition"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {crop.name} ({crop.quantity} {crop.unit})
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Pickup: {bid.pickupDate} • {crop.status.toUpperCase()}
                    </div>
                  </div>
                  <div className="text-base font-bold text-blue-700">
                    ₹{bid.amount.toLocaleString()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </AppCard>

        {/* Search & Grade Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <AppInput
              placeholder={t('searchCrops')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <AppButton
            variant={onlyGradeA ? 'blue' : 'outline'}
            onClick={() => setOnlyGradeA((p) => !p)}
            leftIcon={<Filter className="h-4 w-4" />}
          >
            Grade A+ / A Only
          </AppButton>
        </div>

        {/* Available Crops Marketplace Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {t('availableCrops')}
            </h2>
            <AppBadge label={`${availableCrops.length} ${t('listings')}`} />
          </div>

          {availableCrops.length === 0 ? (
            <AppCard className="py-12 text-center text-slate-500">
              No live crops match your filters right now.
            </AppCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {availableCrops.map((crop) => {
                const heroImg =
                  crop.images[0] || cropImages[crop.name] || cropImages.Wheat;
                const highest =
                  crop.bids.length > 0
                    ? Math.max(...crop.bids.map((b) => b.amount))
                    : null;

                return (
                  <AppCard
                    key={crop.id}
                    className="p-0 overflow-hidden flex flex-col hover:shadow-md transition"
                  >
                    <div className="relative h-44">
                      <ImageWithFallback
                        uri={heroImg}
                        alt={crop.name}
                        className="h-full w-full"
                      />
                      <div className="absolute top-3 left-3">
                        <AppBadge label={crop.category} variant="greenSolid" />
                      </div>
                      <div className="absolute top-3 right-3">
                        <AppBadge
                          label={`Grade ${crop.qualityGrade}`}
                          variant="secondary"
                        />
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {crop.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>
                            {crop.location} • {crop.quantity} {crop.unit}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-end justify-between border-t border-slate-100 pt-3">
                        <div>
                          <div className="text-[11px] text-slate-500">
                            {t('minPrice')}
                          </div>
                          <div className="text-lg font-bold text-slate-900">
                            ₹{crop.minPrice.toLocaleString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[11px] text-slate-500">
                            {highest ? t('highestBid') : `${crop.bids.length} bids`}
                          </div>
                          <div className="text-sm font-bold text-blue-600">
                            {highest ? `₹${highest.toLocaleString()}` : 'No bids yet'}
                          </div>
                        </div>
                      </div>

                      <AppButton
                        variant="blue"
                        onClick={() => navigate(`/crop-marketplace/${crop.id}`)}
                        className="w-full"
                      >
                        {t('viewDetails')}
                      </AppButton>
                    </div>
                  </AppCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export function CropMarketplaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { crops, user, withdrawBid, t } = useApp();
  const [withdrawing, setWithdrawing] = useState(false);

  const crop = crops.find((c) => c.id === id);
  if (!crop) {
    return (
      <AppShell title={t('cropDetails')} accent="blue" showBack>
        <AppCard className="max-w-lg mx-auto text-center">Crop not found.</AppCard>
      </AppShell>
    );
  }

  const myBid =
    user?.role === 'dealer'
      ? crop.bids.find((b) => b.dealerId === user.id)
      : undefined;

  const heroImg = crop.images[0] || cropImages[crop.name] || cropImages.Wheat;

  const handleWithdraw = async () => {
    if (!myBid) return;
    if (!window.confirm(`Withdraw your bid of ₹${myBid.amount.toLocaleString()}?`)) {
      return;
    }
    setWithdrawing(true);
    try {
      await withdrawBid(crop.id, myBid.id);
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <AppShell
      title={crop.name}
      subtitle={`${crop.quantity} ${crop.unit} • ${crop.location}`}
      accent="blue"
      showBack
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AppCard className="p-0 overflow-hidden">
            <ImageWithFallback
              uri={heroImg}
              alt={crop.name}
              className="h-64 sm:h-80 w-full"
            />
            <div className="p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <AppBadge label={crop.category} variant="green" />
                <h2 className="text-2xl font-bold text-slate-900 mt-2">
                  {crop.name}
                </h2>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Quality Grade</div>
                <div className="text-3xl font-bold text-green-600">
                  {crop.qualityGrade} ({crop.qualityScore}%)
                </div>
              </div>
            </div>
          </AppCard>

          <AppCard className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 space-y-3">
            <div className="flex items-center gap-2 font-bold text-purple-900">
              <Sparkles className="h-5 w-5" />
              <span>AI Quality Report</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs text-purple-700">Freshness</div>
                <div className="font-semibold text-purple-950">
                  {crop.freshness || 'Excellent'}
                </div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs text-purple-700">Color Quality</div>
                <div className="font-semibold text-purple-950">
                  {crop.colorQuality || 'Very Good'}
                </div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs text-purple-700">Defects</div>
                <div className="font-semibold text-purple-950">
                  {crop.defectsNote || 'None Detected'}
                </div>
              </div>
            </div>
          </AppCard>
        </div>

        <div className="space-y-6">
          <AppCard className="space-y-4">
            <h3 className="font-bold text-slate-900">{t('farmerInfo')}</h3>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AppAvatar label={crop.farmerName} size={46} />
                <div>
                  <div className="font-semibold text-slate-900">
                    {crop.farmerName}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{crop.location}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {crop.farmerMobile ? (
                  <a
                    href={`tel:${crop.farmerMobile}`}
                    className="rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50"
                    title="Call Farmer"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                ) : null}
                <button
                  onClick={() =>
                    navigate('/chat', {
                      state: {
                        dealerId: crop.farmerId,
                        dealerName: crop.farmerName,
                        cropId: crop.id,
                      },
                    })
                  }
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50"
                  title="Message Farmer"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          </AppCard>

          <AppCard className="space-y-3">
            <h3 className="font-bold text-slate-900">{t('pricingInfo')}</h3>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">{t('quantity')}</span>
              <span className="font-bold text-slate-900">
                {crop.quantity} {crop.unit}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">{t('minPrice')}</span>
              <span className="font-bold text-slate-900">
                ₹{crop.minPrice.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">{t('estMarketPrice')}</span>
              <span className="font-bold text-green-600">
                ₹{crop.estimatedPrice.toLocaleString()}
              </span>
            </div>
          </AppCard>

          {myBid ? (
            <AppCard className="border-blue-200 bg-blue-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{t('myPlacedBids')}</span>
                <span className="text-xl font-bold text-blue-700">
                  ₹{myBid.amount.toLocaleString()}
                </span>
              </div>
              <div className="text-xs text-slate-600">
                {t('preferredPickupDate')}: {myBid.pickupDate}
              </div>
              <div className="flex gap-2.5 pt-1">
                <AppButton
                  variant="blue"
                  onClick={() =>
                    navigate(`/place-bid/${crop.id}`, {
                      state: {
                        existingBid: {
                          id: myBid.id,
                          amount: myBid.amount,
                          pickupDate: myBid.pickupDate,
                        },
                      },
                    })
                  }
                  className="flex-1"
                >
                  {t('updateYourBid')}
                </AppButton>
                <AppButton
                  variant="outline"
                  loading={withdrawing}
                  onClick={handleWithdraw}
                  className="flex-1"
                >
                  {t('withdrawBid')}
                </AppButton>
              </div>
            </AppCard>
          ) : (
            <AppButton
              variant="blue"
              onClick={() => navigate(`/place-bid/${crop.id}`)}
              className="w-full py-3.5 text-base"
            >
              {t('placeYourBid')}
            </AppButton>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export function PlaceBidPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { crops, addBid, updateBid, user, t } = useApp();

  const state = (location.state || {}) as {
    existingBid?: { id: string; amount: number; pickupDate: string };
  };
  const existingBid = state.existingBid;
  const crop = crops.find((c) => c.id === id);

  const [amount, setAmount] = useState(
    existingBid ? String(existingBid.amount) : ''
  );
  const [pickupDate, setPickupDate] = useState(
    existingBid?.pickupDate ? existingBid.pickupDate.slice(0, 10) : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!crop) {
    return (
      <AppShell title={t('placeYourBid')} accent="blue" showBack>
        <AppCard className="max-w-lg mx-auto text-center">Crop not found.</AppCard>
      </AppShell>
    );
  }

  const parsedAmount = parseInt(amount || '0', 10);
  const invalidAmount = Boolean(amount) && parsedAmount < crop.minPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !pickupDate || parsedAmount < crop.minPrice) return;
    setError(null);
    setSubmitting(true);
    try {
      if (existingBid) {
        await updateBid(crop.id, existingBid.id, parsedAmount, pickupDate);
      } else {
        await addBid(crop.id, {
          id: Date.now().toString(),
          dealerId: user.id,
          dealerName: user.name,
          dealerRating: user.rating || 0,
          amount: parsedAmount,
          pickupDate,
          timestamp: new Date(),
          trustScore: 85,
        });
      }
      navigate('/success-sale', {
        state: {
          mode: 'bid',
          cropName: `${crop.name} (${crop.quantity} ${crop.unit})`,
          amount: parsedAmount,
          dealerName: user.name,
          dealerId: user.id,
          pickupDate,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit bid');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title={existingBid ? t('updateYourBid') : t('placeYourBid')}
      subtitle={`${crop.name} • ${crop.quantity} ${crop.unit}`}
      accent="blue"
      showBack
    >
      <div className="max-w-xl mx-auto space-y-5">
        <AppCard className="flex items-center justify-between bg-blue-50 border-blue-200">
          <span className="text-sm font-medium text-blue-900">
            {t('minPrice')} Required
          </span>
          <span className="text-2xl font-bold text-blue-700">
            ₹{crop.minPrice.toLocaleString()}
          </span>
        </AppCard>

        <AppCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <AppInput
              label="Your Bid Amount"
              type="number"
              min={crop.minPrice}
              placeholder="Enter your bid amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              leftIcon={<DollarSign className="h-4 w-4" />}
              error={
                invalidAmount
                  ? `Bid must be at least ₹${crop.minPrice.toLocaleString()}`
                  : undefined
              }
              required
            />

            <AppInput
              label={t('preferredPickupDate')}
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              leftIcon={<Calendar className="h-4 w-4" />}
              required
            />

            <AppButton
              type="submit"
              variant="blue"
              loading={submitting}
              disabled={!amount || !pickupDate || parsedAmount < crop.minPrice}
              className="w-full py-3"
            >
              {existingBid ? t('updateYourBid') : t('submitBid')}
            </AppButton>
          </form>
        </AppCard>
      </div>
    </AppShell>
  );
}
