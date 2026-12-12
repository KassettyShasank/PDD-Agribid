import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  Camera,
  CheckCircle2,
  DollarSign,
  Edit3,
  Globe,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Phone,
  Send,
  Shield,
  Sparkles,
  Star,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  ProgressBar,
  SimpleBarChart,
  SimpleLineChart,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import {
  AnalyticsResponse,
  api,
  ChatMessageDto,
  DealerRatingsResponse,
  MarketInsightsResponse,
} from '../services/api';
import { uploadImageFile } from '../utils/uploadHelper';

export function AnalyticsPage() {
  const location = useLocation();
  const { user, t } = useApp();
  const variantParam = new URLSearchParams(location.search).get('variant');
  const variant =
    variantParam === 'dealer'
      ? 'dealer'
      : user?.role === 'dealer'
      ? 'dealer'
      : 'farmer';

  const [data, setData] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    void api
      .getAnalytics(user.id, variant)
      .then((res) => setData(res))
      .catch(() => {});
  }, [user?.id, variant]);

  const summary = data?.summary ?? {
    totalAmount: 0,
    totalCount: 0,
    avgRating: user?.rating ?? 0,
    bestSellingCrop: 'N/A',
  };

  return (
    <AppShell
      title={variant === 'dealer' ? t('performance') : t('analytics')}
      subtitle={`${variant.toUpperCase()} overview`}
      accent={variant === 'farmer' ? 'green' : 'blue'}
      showBack
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AppCard className="space-y-1">
            <DollarSign className="h-5 w-5 text-green-600" />
            <div className="text-2xl font-bold text-slate-900">
              ₹{summary.totalAmount.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500">
              {variant === 'dealer' ? t('totalSpent') : t('totalEarnings')}
            </div>
          </AppCard>
          <AppCard className="space-y-1">
            <Package className="h-5 w-5 text-blue-600" />
            <div className="text-2xl font-bold text-slate-900">
              {summary.totalCount}
            </div>
            <div className="text-xs text-slate-500">
              {variant === 'dealer' ? t('purchases') : t('sales')}
            </div>
          </AppCard>
          <AppCard className="space-y-1">
            <Star className="h-5 w-5 text-amber-500" />
            <div className="text-2xl font-bold text-slate-900">
              {summary.avgRating.toFixed(1)}
            </div>
            <div className="text-xs text-slate-500">{t('rating')}</div>
          </AppCard>
          <AppCard className="space-y-1">
            <TrendingUp className="h-5 w-5 text-purple-600" />
            <div className="text-xl font-bold text-slate-900 truncate">
              {summary.bestSellingCrop}
            </div>
            <div className="text-xs text-slate-500">Top Crop</div>
          </AppCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AppCard className="space-y-3">
            <h2 className="font-bold text-slate-900">Monthly Volume</h2>
            <SimpleBarChart data={data?.monthlyEarnings ?? []} />
          </AppCard>

          <AppCard className="space-y-3">
            <h2 className="font-bold text-slate-900">Sales Trend</h2>
            <SimpleLineChart
              labels={(data?.salesTrend ?? []).map((p) => p.label)}
              series={[
                {
                  key: 'trend',
                  color: variant === 'farmer' ? '#16a34a' : '#2563eb',
                  values: (data?.salesTrend ?? []).map((p) => p.value),
                },
              ]}
            />
          </AppCard>
        </div>

        <AppCard className="space-y-3">
          <h2 className="font-bold text-slate-900">Top Crops Breakdown</h2>
          {(data?.bestSellingCrops ?? []).length === 0 ? (
            <p className="text-sm text-slate-500">No completed crop transactions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(data?.bestSellingCrops ?? []).map((item) => (
                <div key={item.name} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.sales} deals</div>
                  </div>
                  <div className="font-bold text-green-600">
                    ₹{item.earnings.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </AppCard>
      </div>
    </AppShell>
  );
}

export function AIMarketInsightsPage() {
  const { t } = useApp();
  const [insights, setInsights] = useState<MarketInsightsResponse | null>(null);

  useEffect(() => {
    void api
      .getMarketInsights()
      .then((res) => setInsights(res))
      .catch(() => {});
  }, []);

  return (
    <AppShell
      title={t('marketPriceTrends')}
      subtitle="Live market prices and demand signals"
      accent="purple"
      showBack
      rightSlot={<Sparkles className="h-5 w-5" />}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AppCard className="lg:col-span-2 space-y-4">
            <h2 className="font-bold text-slate-900">Price Movements</h2>
            <SimpleLineChart
              labels={insights?.days ?? []}
              series={insights?.series ?? []}
            />
          </AppCard>

          <AppCard className="space-y-3">
            <h2 className="font-bold text-slate-900">High Demand Crops</h2>
            {(insights?.highDemand ?? []).map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
              >
                <span className="font-semibold text-slate-900">{item.name}</span>
                <AppBadge label={`${item.bidCount} bids`} variant="purple" />
              </div>
            ))}
          </AppCard>
        </div>

        <AppCard className="space-y-3">
          <h2 className="font-bold text-slate-900">Trending Crop Forecasts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(insights?.trending ?? []).map((item) => (
              <div
                key={item.cropName}
                className="rounded-2xl border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{item.cropName}</span>
                  <AppBadge
                    label={`${item.demandPct >= 0 ? '+' : ''}${item.demandPct}%`}
                    variant={item.demandPct >= 0 ? 'green' : 'blue'}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Current: ₹{item.latestPrice}/kg</span>
                  <span>Forecast: ₹{item.forecastPrice}/kg</span>
                </div>
              </div>
            ))}
          </div>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function DealerRatingsPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<DealerRatingsResponse | null>(null);
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    void api
      .getDealerRatings(id)
      .then((res) => setData(res))
      .catch(() => {});
  }, [id]);

  const handleHelpful = async (reviewId: string) => {
    if (helpfulIds.includes(reviewId)) return;
    setHelpfulIds((p) => [...p, reviewId]);
    setData((prev) =>
      prev
        ? {
            ...prev,
            reviews: prev.reviews.map((r) =>
              r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
            ),
          }
        : prev
    );
    await api.markReviewHelpful(reviewId).catch(() => {});
  };

  const dealer = data?.dealer;

  return (
    <AppShell title="Dealer Reviews" accent="blue" showBack>
      {!dealer ? (
        <AppCard className="max-w-lg mx-auto text-center">
          Loading dealer reviews...
        </AppCard>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          <AppCard className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <AppAvatar label={dealer.name} size={64} />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{dealer.name}</h2>
                  {dealer.verified ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : null}
                </div>
                <div className="text-sm text-slate-500">
                  {dealer.location} • {dealer.totalPurchases} purchases • Trust{' '}
                  {dealer.trustScore}%
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-slate-900">
                {dealer.rating.toFixed(1)} ★
              </div>
            </div>
          </AppCard>

          <AppCard className="space-y-3">
            <h3 className="font-bold text-slate-900">Rating Breakdown</h3>
            {(data?.ratingDistribution ?? []).map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-sm">
                <span className="w-10 font-semibold">{row.stars}★</span>
                <div className="flex-1">
                  <ProgressBar value={row.percentage} colorClass="bg-amber-400" />
                </div>
                <span className="w-10 text-right text-slate-500">{row.count}</span>
              </div>
            ))}
          </AppCard>

          <AppCard className="space-y-4">
            <h3 className="font-bold text-slate-900">Farmer Reviews</h3>
            {(data?.reviews ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {(data?.reviews ?? []).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        {rev.farmerName}
                      </span>
                      <span className="text-sm font-bold text-amber-500">
                        {rev.rating} ★
                      </span>
                    </div>
                    {rev.comment ? (
                      <p className="text-sm text-slate-600">{rev.comment}</p>
                    ) : null}
                    <button
                      onClick={() => handleHelpful(rev.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>Helpful ({rev.helpfulCount})</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </AppCard>
        </div>
      )}
    </AppShell>
  );
}

export function NotificationsPage() {
  const { notifications, markAllNotificationsRead, t } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppShell
      title={t('notifications')}
      subtitle={`${unreadCount} unread`}
      showBack
      rightSlot={
        unreadCount > 0 ? (
          <button
            onClick={() => void markAllNotificationsRead()}
            className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
          >
            {t('markAllRead')}
          </button>
        ) : null
      }
    >
      <div className="max-w-3xl mx-auto space-y-3">
        {notifications.length === 0 ? (
          <AppCard className="py-12 text-center space-y-2">
            <Bell className="mx-auto h-10 w-10 text-slate-300" />
            <p className="font-semibold text-slate-700">No notifications yet</p>
          </AppCard>
        ) : (
          notifications.map((n) => (
            <AppCard
              key={n.id}
              className={!n.read ? 'border-green-300 bg-green-50/40' : ''}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">{n.title}</div>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <div className="text-xs text-slate-400 mt-1">
                    {new Date(n.timestamp).toLocaleString()}
                  </div>
                </div>
                {!n.read ? <AppBadge label="New" variant="greenSolid" /> : null}
              </div>
            </AppCard>
          ))
        )}
      </div>
    </AppShell>
  );
}

export function ChatPage() {
  const location = useLocation();
  const { user } = useApp();
  const state = (location.state || {}) as {
    dealerId?: string;
    dealerName?: string;
    cropId?: string;
  };
  const currentUserId = user?.id || '1';
  const partnerId = state.dealerId || '5';

  const [partnerName, setPartnerName] = useState(state.dealerName || 'User');
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    void api
      .getChat(currentUserId, partnerId)
      .then((res) => {
        if (res.partnerName) setPartnerName(res.partnerName);
        setMessages(res.messages || []);
      })
      .catch(() => {});
  }, [currentUserId, partnerId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setText('');
    try {
      const res = await api.sendChat({
        senderId: currentUserId,
        receiverId: partnerId,
        cropId: state.cropId,
        text: trimmed,
      });
      if (res.message) setMessages((prev) => [...prev, res.message]);
    } catch {
      setText(trimmed);
    }
  };

  return (
    <AppShell title={partnerName} showBack>
      <div className="max-w-3xl mx-auto">
        <AppCard className="flex flex-col h-[70vh] p-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
            {messages.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-8">
                Start a conversation with {partnerName}
              </p>
            ) : (
              messages.map((m) => {
                const mine = m.senderId === currentUserId;
                return (
                  <div
                    key={m.id}
                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine
                          ? 'bg-green-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-900'
                      }`}
                    >
                      <div>{m.text}</div>
                      <div
                        className={`mt-1 text-[10px] ${
                          mine ? 'text-green-100' : 'text-slate-400'
                        }`}
                      >
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-green-500 focus:bg-white focus:outline-none"
            />
            <AppButton type="submit" leftIcon={<Send className="h-4 w-4" />}>
              Send
            </AppButton>
          </form>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function ProfilePage() {
  const { user, setUser, t } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [locationVal, setLocationVal] = useState(user?.farmLocation || '');
  const [photo, setPhoto] = useState(user?.profilePhoto || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setPhoto(url);
      const res = await api.updateProfile({ profilePhoto: url });
      if (res.user) setUser(res.user);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: name.trim() || user.name,
        farmLocation: locationVal.trim(),
        profilePhoto: photo || undefined,
      });
      if (res.user) setUser(res.user);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title={t('profile')} showBack>
      <div className="max-w-3xl mx-auto space-y-6">
        <AppCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <AppAvatar
                  label={user?.name || 'User'}
                  imageUri={photo || user?.profilePhoto}
                  size={76}
                />
                <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-green-600 p-1.5 text-white shadow hover:bg-green-700">
                  <Camera className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    {user?.name || 'User'}
                  </h2>
                  {user?.verified ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : null}
                </div>
                <AppBadge label={(user?.role || 'user').toUpperCase()} />
                <div className="text-sm text-slate-600 mt-1">
                  {(user?.rating ?? 0).toFixed(1)} ★ ({user?.reviewCount ?? 0} reviews)
                </div>
              </div>
            </div>

            <AppButton
              variant="outline"
              onClick={() => setEditing((p) => !p)}
              leftIcon={<Edit3 className="h-4 w-4" />}
            >
              Edit Profile
            </AppButton>
          </div>

          {editing ? (
            <form
              onSubmit={handleSave}
              className="space-y-4 border-t border-slate-100 pt-4"
            >
              <AppInput
                label={t('fullName')}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <AppInput
                label={t('farmLocation')}
                value={locationVal}
                onChange={(e) => setLocationVal(e.target.value)}
              />
              <AppButton type="submit" loading={saving}>
                {t('save')}
              </AppButton>
            </form>
          ) : null}
        </AppCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AppCard className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-slate-500" />
            <div>
              <div className="text-xs text-slate-500">{t('mobileNumber')}</div>
              <div className="font-semibold text-slate-900">
                {user?.mobile || 'Not provided'}
              </div>
            </div>
          </AppCard>
          <AppCard className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-slate-500" />
            <div>
              <div className="text-xs text-slate-500">{t('farmLocation')}</div>
              <div className="font-semibold text-slate-900">
                {user?.farmLocation || 'Not specified'}
              </div>
            </div>
          </AppCard>
        </div>

        {user?.mainCrops && user.mainCrops.length > 0 ? (
          <AppCard className="space-y-3">
            <h3 className="font-bold text-slate-900">{t('mainCrops')}</h3>
            <div className="flex flex-wrap gap-2">
              {user.mainCrops.map((c) => (
                <AppBadge key={c} label={c} variant="green" />
              ))}
            </div>
          </AppCard>
        ) : null}
      </div>
    </AppShell>
  );
}

export function SettingsPage() {
  const { language, logout, t } = useApp();
  const navigate = useNavigate();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/role-selection', { replace: true });
  };

  return (
    <AppShell title={t('settings')} showBack>
      <div className="max-w-2xl mx-auto space-y-5">
        {infoMsg ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {infoMsg}
          </div>
        ) : null}

        <AppCard className="p-0 overflow-hidden divide-y divide-slate-100">
          <button
            onClick={() => navigate('/language')}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-slate-500" />
              <span className="font-medium text-slate-900">
                {t('languageLabel')}
              </span>
            </div>
            <AppBadge label={language.toUpperCase()} />
          </button>

          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-slate-500" />
              <span className="font-medium text-slate-900">
                {t('notifications')}
              </span>
            </div>
            <input
              type="checkbox"
              checked={pushEnabled}
              onChange={(e) => setPushEnabled(e.target.checked)}
              className="h-4 w-4 accent-green-600"
            />
          </div>

          <button
            onClick={() =>
              setInfoMsg(
                'Your profile and Aadhaar verification documents are encrypted and shared only with verified counterparties.'
              )
            }
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-slate-500" />
              <span className="font-medium text-slate-900">
                {t('privacySettings')}
              </span>
            </div>
          </button>

          <button
            onClick={() =>
              setInfoMsg(
                'Need assistance with bidding or crop verification? Reach AgriBid Support at 1800-AGRIBID.'
              )
            }
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="h-5 w-5 text-slate-500" />
              <span className="font-medium text-slate-900">
                {t('helpSupport')}
              </span>
            </div>
          </button>
        </AppCard>

        <AppButton
          variant="danger"
          onClick={handleLogout}
          leftIcon={<LogOut className="h-4 w-4" />}
          className="w-full py-3"
        >
          {t('logout')}
        </AppButton>
      </div>
    </AppShell>
  );
}
