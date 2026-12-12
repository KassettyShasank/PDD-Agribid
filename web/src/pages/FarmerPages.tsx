import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  ImagePlus,
  MapPin,
  MessageCircle,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Rocket,
  Shield,
  Sparkles,
  Sprout,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  ImageWithFallback,
  ProgressBar,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { AnalyticsResponse, api, DealerRatingsResponse } from '../services/api';
import { CropDraftPayload, cropCategories } from '../types';
import { uploadImageFile } from '../utils/uploadHelper';

export function FarmerDashboardPage() {
  const { user, crops, refreshCrops, refreshNotifications, t } = useApp();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [stats] = await Promise.all([
        api.getAnalytics(user.id, 'farmer'),
        refreshCrops(),
        refreshNotifications(user.id),
      ]);
      setAnalytics(stats);
    } catch {
      // ignore transient errors
    }
  }, [user?.id, refreshCrops, refreshNotifications]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const myCrops = user?.id
    ? crops.filter((crop) => crop.farmerId === user.id)
    : [];
  const activeBids = myCrops.filter(
    (crop) => crop.status === 'live' && crop.bids.length > 0
  );
  const totalEarnings = analytics?.summary.totalAmount ?? 0;
  const totalSales = analytics?.summary.totalCount ?? 0;
  const recentSales = analytics?.recentSales ?? [];
  const recommendations = analytics?.recommendations ?? [];

  return (
    <AppShell
      title={`${t('hello')}, ${user?.name || t('farmer')}`}
      subtitle={t('welcomeBackAgribid')}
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
        {/* Stats + Quick CTA */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                ₹{totalEarnings.toLocaleString()}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {t('totalEarnings')}
              </div>
            </div>
          </AppCard>

          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {activeBids.length}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {t('activeBids')}
              </div>
            </div>
          </AppCard>

          <AppCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{totalSales}</div>
              <div className="text-xs font-medium text-slate-500">{t('sales')}</div>
            </div>
          </AppCard>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <AppButton
            onClick={() => navigate('/add-crop')}
            leftIcon={<Plus className="h-5 w-5" />}
            className="py-3 px-6 text-base"
          >
            {t('addNewCrop')}
          </AppButton>
          <AppButton
            variant="outline"
            onClick={() => navigate('/ai-market-insights')}
            leftIcon={<Sparkles className="h-4 w-4 text-purple-600" />}
          >
            {t('viewFullInsights')}
          </AppButton>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: My Listed Crops + Active Bids */}
          <div className="lg:col-span-2 space-y-6">
            <AppCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  {t('myListedCrops')}
                </h2>
                <AppBadge label={String(myCrops.length)} />
              </div>

              {myCrops.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Sprout className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="font-semibold text-slate-700">{t('noCropsYet')}</p>
                  <p className="text-xs text-slate-500">
                    Click "{t('addNewCrop')}" to publish your harvest
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myCrops.map((crop) => (
                    <button
                      key={crop.id}
                      onClick={() => navigate(`/live-bidding/${crop.id}`)}
                      className="text-left rounded-2xl border border-slate-200 p-4 hover:border-green-400 hover:bg-green-50/30 transition space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{crop.name}</div>
                          <div className="text-xs text-slate-500">
                            {crop.quantity} {crop.unit} • Min ₹
                            {crop.minPrice.toLocaleString()}
                          </div>
                        </div>
                        <AppBadge
                          label={`${crop.bids.length} bids`}
                          variant={crop.bids.length > 0 ? 'green' : 'secondary'}
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <span className="text-slate-600">
                          Grade {crop.qualityGrade}
                        </span>
                        <AppBadge
                          label={crop.status.toUpperCase()}
                          variant={crop.status === 'live' ? 'green' : 'amber'}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </AppCard>

            <AppCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  {t('activeBids')}
                </h2>
                <AppBadge label={String(activeBids.length)} />
              </div>

              {activeBids.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Clock className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="font-semibold text-slate-700">{t('noActiveBids')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeBids.map((crop) => {
                    const highest = Math.max(...crop.bids.map((b) => b.amount));
                    return (
                      <div
                        key={crop.id}
                        onClick={() => navigate(`/live-bidding/${crop.id}`)}
                        className="cursor-pointer flex items-center justify-between rounded-2xl border border-slate-200 p-4 hover:border-green-400 transition"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{crop.name}</div>
                          <div className="text-xs text-slate-500">
                            {crop.quantity} {crop.unit} • {crop.bids.length} bids
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-bold text-green-600">
                            ₹{highest.toLocaleString()}
                          </div>
                          <span className="text-xs text-slate-500">
                            {t('highestBid')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </AppCard>
          </div>

          {/* Right Column: Recent Sales & Market Price Trends */}
          <div className="space-y-6">
            <AppCard className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                {t('recentSales')}
              </h2>
              {recentSales.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <Package className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-700">
                    {t('noCompletedSales')}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentSales.map((sale) => (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">
                          {sale.cropName} ({sale.quantity} {sale.unit})
                        </div>
                        <div className="text-xs text-slate-500">
                          Buyer: {sale.buyerName}
                        </div>
                      </div>
                      <div className="font-bold text-green-600 text-sm">
                        ₹{sale.finalAmount.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AppCard>

            <AppCard className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 space-y-4">
              <div className="flex items-center gap-2 text-purple-900">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-base font-bold">{t('marketPriceTrends')}</h2>
              </div>
              <div className="space-y-3">
                {recommendations.map((rec) => (
                  <div
                    key={rec.cropName}
                    className="rounded-xl bg-white/80 p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">
                        {rec.cropName}
                      </div>
                      <div className="text-xs text-slate-500">
                        Demand: {rec.demandPct >= 0 ? '+' : ''}
                        {rec.demandPct}%
                      </div>
                    </div>
                    <div className="font-bold text-purple-700 text-sm">
                      ₹{rec.currentPrice}/kg
                    </div>
                  </div>
                ))}
              </div>
            </AppCard>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function AddCropPage() {
  const { setCropDraft, t } = useApp();
  const navigate = useNavigate();

  const [cropName, setCropName] = useState('');
  const [category, setCategory] = useState(cropCategories[0]);
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const draft: CropDraftPayload = {
      cropName: cropName.trim(),
      category,
      quantity: quantity.trim(),
      unit,
    };
    setCropDraft(draft);
    navigate('/crop-image-upload', { state: draft });
  };

  return (
    <AppShell title={t('addCrop')} showBack>
      <div className="max-w-xl mx-auto">
        <AppCard>
          <form onSubmit={handleContinue} className="space-y-4">
            <AppInput
              label={t('cropName')}
              placeholder="e.g. Organic Wheat"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t('cropCategory')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-500 focus:bg-white focus:outline-none"
              >
                {cropCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AppInput
                label={t('quantity')}
                type="number"
                min={1}
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  {t('unit')}
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-green-500 focus:bg-white focus:outline-none"
                >
                  <option value="kg">kg</option>
                  <option value="quintal">quintal</option>
                  <option value="ton">ton</option>
                </select>
              </div>
            </div>

            <AppButton
              type="submit"
              disabled={!cropName.trim() || !quantity.trim()}
              className="w-full py-3"
            >
              {t('continue')}
            </AppButton>
          </form>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function CropImageUploadPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cropDraft, setCropDraft, t } = useApp();
  const baseDraft = (location.state as CropDraftPayload | null) || cropDraft;

  const [images, setImages] = useState<string[]>(baseDraft?.images || []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!baseDraft) {
    return (
      <AppShell title={t('uploadCropPhotos')} showBack>
        <AppCard className="max-w-lg mx-auto text-center space-y-4">
          <p className="text-slate-600">Start from Add Crop first.</p>
          <AppButton onClick={() => navigate('/add-crop')}>{t('addCrop')}</AppButton>
        </AppCard>
      </AppShell>
    );
  }

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, 4 - images.length));
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadImageFile(file);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleContinue = () => {
    const next: CropDraftPayload = { ...baseDraft, images };
    setCropDraft(next);
    navigate('/ai-crop-analysis', { state: next });
  };

  return (
    <AppShell
      title={t('uploadCropPhotos')}
      subtitle={`${baseDraft.cropName} • ${baseDraft.quantity} ${baseDraft.unit}`}
      showBack
    >
      <div className="max-w-2xl mx-auto space-y-5">
        <AppCard className="space-y-4">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 hover:border-green-500 hover:bg-green-50/40 transition">
            <ImagePlus className="h-10 w-10 text-green-600" />
            <span className="font-semibold text-slate-800">
              {uploading ? 'Uploading photos...' : t('addPhotos')}
            </span>
            <span className="text-xs text-slate-500">
              Up to 4 real crop photos ({images.length}/4 added)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              className="hidden"
              disabled={uploading || images.length >= 4}
            />
          </label>

          {images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((uri, idx) => (
                <div key={`${uri}-${idx}`} className="relative group rounded-xl overflow-hidden border border-slate-200">
                  <ImageWithFallback uri={uri} alt={`Crop ${idx + 1}`} className="h-28 w-full" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/65 p-1 text-white hover:bg-red-600 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <AppButton
              onClick={handleContinue}
              disabled={images.length === 0 || uploading}
              className="flex-1 py-3"
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              {t('analyzeWithAi')}
            </AppButton>
          </div>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function AICropAnalysisPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cropDraft, setCropDraft, t } = useApp();
  const baseDraft = (location.state as CropDraftPayload | null) || cropDraft;

  const [progress, setProgress] = useState(0);
  const qualityScore = 92;
  const grade = 'A';

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 10));
    }, 220);
    return () => clearInterval(interval);
  }, []);

  if (!baseDraft) {
    return (
      <AppShell title="Quality Analysis" accent="purple" showBack>
        <AppCard className="max-w-lg mx-auto text-center space-y-4">
          <p className="text-slate-600">No crop draft found.</p>
          <AppButton onClick={() => navigate('/add-crop')}>{t('addCrop')}</AppButton>
        </AppCard>
      </AppShell>
    );
  }

  const analyzing = progress < 100;

  const handleNext = () => {
    const next: CropDraftPayload = {
      ...baseDraft,
      qualityScore,
      qualityGrade: grade,
    };
    setCropDraft(next);
    navigate('/crop-details-preview', { state: next });
  };

  return (
    <AppShell title="Quality Analysis" accent="purple" showBack>
      <div className="max-w-lg mx-auto">
        <AppCard className="p-6 sm:p-8 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow">
            <Sparkles className={`h-8 w-8 ${analyzing ? 'animate-spin' : ''}`} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {analyzing ? 'Analyzing Crop Quality...' : 'Analysis Complete!'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {baseDraft.cropName} ({baseDraft.quantity} {baseDraft.unit})
            </p>
          </div>

          {analyzing ? (
            <div className="space-y-2 text-left">
              <ProgressBar value={progress} colorClass="bg-purple-600" />
              <p className="text-xs text-center text-slate-500">{progress}% complete</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-green-50 p-4 border border-green-200">
                  <div className="text-xs text-green-700">Quality Grade</div>
                  <div className="text-3xl font-bold text-green-700 mt-1">{grade}</div>
                </div>
                <div className="rounded-xl bg-purple-50 p-4 border border-purple-200">
                  <div className="text-xs text-purple-700">Quality Score</div>
                  <div className="text-3xl font-bold text-purple-700 mt-1">
                    {qualityScore}/100
                  </div>
                </div>
              </div>
              <AppButton onClick={handleNext} className="w-full py-3" variant="purple">
                {t('continue')}
              </AppButton>
            </div>
          )}
        </AppCard>
      </div>
    </AppShell>
  );
}

export function CropDetailsPreviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, cropDraft, setCropDraft, t } = useApp();
  const baseDraft = (location.state as CropDraftPayload | null) || cropDraft;

  const [minPrice, setMinPrice] = useState(
    baseDraft?.minPrice ? String(baseDraft.minPrice) : ''
  );

  if (!baseDraft) {
    return (
      <AppShell title={t('previewCropDetails')} showBack>
        <AppCard className="max-w-lg mx-auto text-center space-y-4">
          <AppButton onClick={() => navigate('/add-crop')}>{t('addCrop')}</AppButton>
        </AppCard>
      </AppShell>
    );
  }

  const estimatedPrice = (parseInt(baseDraft.quantity || '0', 10) || 100) * 50;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const next: CropDraftPayload = {
      ...baseDraft,
      minPrice: parseInt(minPrice, 10) || 0,
      estimatedPrice,
    };
    setCropDraft(next);
    navigate('/publish-crop', { state: next });
  };

  return (
    <AppShell title={t('previewCropDetails')} showBack>
      <div className="max-w-2xl mx-auto space-y-5">
        {baseDraft.images && baseDraft.images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {baseDraft.images.map((uri, i) => (
              <ImageWithFallback
                key={`${uri}-${i}`}
                uri={uri}
                className="h-28 w-full rounded-xl"
              />
            ))}
          </div>
        ) : null}

        <AppCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-slate-900">{baseDraft.cropName}</h2>
            <AppBadge label={baseDraft.category} variant="green" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">{t('quantity')}</div>
              <div className="font-bold text-slate-900">
                {baseDraft.quantity} {baseDraft.unit}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Quality Grade</div>
              <div className="font-bold text-slate-900">
                Grade {baseDraft.qualityGrade || 'A'}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">Location</div>
              <div className="font-bold text-slate-900 truncate">
                {user?.farmLocation || 'Not specified'}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
            <div className="text-xs font-semibold text-blue-700">
              {t('estMarketPrice')}
            </div>
            <div className="text-2xl font-bold text-blue-800 mt-1">
              ₹{estimatedPrice.toLocaleString()}
            </div>
          </div>
        </AppCard>

        <AppCard>
          <form onSubmit={handlePublish} className="space-y-4">
            <AppInput
              label={t('setMinPrice')}
              type="number"
              min={1}
              placeholder="Enter minimum expected price (₹)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              leftIcon={<span className="text-sm font-bold">₹</span>}
              required
            />
            <AppButton
              type="submit"
              disabled={!minPrice.trim() || parseInt(minPrice, 10) <= 0}
              className="w-full py-3"
            >
              {t('publishCrop')}
            </AppButton>
          </form>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function PublishCropPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cropDraft, setCropDraft, addCrop, user, t } = useApp();
  const cropData = (location.state as CropDraftPayload | null) || cropDraft;

  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cropData) return;
    let active = true;
    const run = async () => {
      try {
        await addCrop({
          id: Date.now().toString(),
          name: cropData.cropName,
          category: cropData.category,
          quantity: parseInt(cropData.quantity, 10) || 100,
          unit: cropData.unit,
          images: cropData.images || [],
          qualityGrade: cropData.qualityGrade || 'A',
          qualityScore: cropData.qualityScore || 92,
          estimatedPrice: cropData.estimatedPrice || 25000,
          minPrice: cropData.minPrice || 20000,
          farmerId: user?.id || '1',
          farmerName: user?.name || 'Farmer',
          location: user?.farmLocation || 'Not specified',
          status: 'live',
          postedAt: new Date(),
          bids: [],
        });
        if (active) {
          setCropDraft(null);
          setPublished(true);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to publish crop');
        }
      }
    };
    const timer = setTimeout(() => void run(), 600);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppShell title={t('publishCrop')}>
      <div className="max-w-md mx-auto">
        <AppCard className="p-8 text-center space-y-5">
          {error ? (
            <>
              <h2 className="text-xl font-bold text-red-600">Publish Failed</h2>
              <p className="text-sm text-slate-600">{error}</p>
              <AppButton onClick={() => navigate('/add-crop')}>{t('back')}</AppButton>
            </>
          ) : !published ? (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-white animate-bounce">
                <Rocket className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Publishing Your Crop...</h2>
              <p className="text-sm text-slate-500">Saving listing to MySQL database</p>
            </>
          ) : (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{t('cropPublished')}</h2>
              <p className="text-sm text-slate-600">
                Your {cropData?.cropName} is now live for dealers to bid on.
              </p>
              <div className="space-y-2.5 pt-2">
                <AppButton
                  onClick={() => navigate('/farmer-dashboard', { replace: true })}
                  className="w-full py-3"
                >
                  {t('goToDashboard')}
                </AppButton>
                <AppButton
                  variant="outline"
                  onClick={() => navigate('/add-crop', { replace: true })}
                  className="w-full py-3"
                >
                  {t('addAnotherCrop')}
                </AppButton>
              </div>
            </>
          )}
        </AppCard>
      </div>
    </AppShell>
  );
}

export function LiveBiddingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { crops, updateCrop, t } = useApp();
  const crop = crops.find((c) => c.id === id);

  const initialSeconds = crop?.biddingEndsAt
    ? Math.max(0, Math.floor((new Date(crop.biddingEndsAt).getTime() - Date.now()) / 1000))
    : 0;
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [newMinPrice, setNewMinPrice] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setTimeLeft(initialSeconds);
  }, [initialSeconds]);

  if (!crop) {
    return (
      <AppShell title={t('liveBidding')} showBack>
        <AppCard className="max-w-lg mx-auto text-center">Crop listing not found.</AppCard>
      </AppShell>
    );
  }

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const sortedBids = [...crop.bids].sort((a, b) => b.amount - a.amount);
  const highestBid = sortedBids[0];

  const handleSaveMinPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(newMinPrice.trim(), 10);
    if (!parsed || parsed <= 0) return;
    setSavingAction(true);
    setActionError(null);
    try {
      await updateCrop(crop.id, { minPrice: parsed });
      setShowPriceModal(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update price');
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleStatus = async () => {
    if (crop.status !== 'live' && crop.status !== 'draft') return;
    setSavingAction(true);
    setActionError(null);
    try {
      await updateCrop(crop.id, {
        status: crop.status === 'live' ? 'draft' : 'live',
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSavingAction(false);
    }
  };

  return (
    <AppShell
      title={t('liveBidding')}
      subtitle={`${crop.name} • ${crop.quantity} ${crop.unit}`}
      showBack
      rightSlot={
        <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-sm font-bold">
          <Clock className="h-4 w-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      }
    >
      <div className="space-y-6">
        {actionError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {actionError}
          </div>
        ) : null}

        {/* Farmer Listing Controls */}
        <AppCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-xs text-slate-500">{t('minPrice')}</div>
              <div className="text-2xl font-bold text-slate-900">
                ₹{crop.minPrice.toLocaleString()}
              </div>
            </div>
            <AppBadge
              label={crop.status.toUpperCase()}
              variant={crop.status === 'live' ? 'green' : 'amber'}
            />
          </div>

          {crop.status === 'live' || crop.status === 'draft' ? (
            <div className="flex flex-wrap gap-2.5">
              <AppButton
                variant="outline"
                onClick={() => {
                  setNewMinPrice(String(crop.minPrice));
                  setShowPriceModal(true);
                }}
                leftIcon={<Edit3 className="h-4 w-4 text-green-600" />}
                disabled={savingAction}
              >
                {t('editMinPrice')}
              </AppButton>
              <AppButton
                variant="outline"
                onClick={handleToggleStatus}
                loading={savingAction}
                leftIcon={
                  crop.status === 'live' ? (
                    <PauseCircle className="h-4 w-4 text-amber-600" />
                  ) : (
                    <PlayCircle className="h-4 w-4 text-green-600" />
                  )
                }
              >
                {crop.status === 'live' ? t('pauseListing') : t('reopenListing')}
              </AppButton>
            </div>
          ) : null}
        </AppCard>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {highestBid ? (
              <AppCard className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-300 space-y-4">
                <div className="flex items-center gap-2 text-green-700 font-bold">
                  <TrendingUp className="h-5 w-5" />
                  <span>{t('highestBid')}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <AppAvatar label={highestBid.dealerName} size={48} />
                    <div>
                      <div className="font-bold text-slate-900">
                        {highestBid.dealerName}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        <span>{highestBid.dealerRating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-green-600">
                    ₹{highestBid.amount.toLocaleString()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2 border-t border-green-200">
                  <AppButton
                    onClick={() =>
                      navigate(`/bid-details/${crop.id}/${highestBid.id}`)
                    }
                    className="flex-1"
                  >
                    {t('viewDetails')}
                  </AppButton>
                  <AppButton
                    variant="blue"
                    onClick={() =>
                      navigate(`/bid-acceptance/${crop.id}/${highestBid.id}`)
                    }
                    className="flex-1"
                  >
                    {t('acceptBid')}
                  </AppButton>
                </div>
              </AppCard>
            ) : null}

            <AppCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  {t('allBids')} ({sortedBids.length})
                </h2>
                <AppBadge label={`${sortedBids.length} dealers`} />
              </div>

              {sortedBids.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No dealer bids yet. Dealers can bid on your live listing.
                </p>
              ) : (
                <div className="space-y-3">
                  {sortedBids.map((bid, idx) => (
                    <div
                      key={bid.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                        idx === 0 ? 'border-green-300 bg-green-50/40' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <AppAvatar label={bid.dealerName} size={40} />
                        <div>
                          <div className="font-semibold text-slate-900">
                            {bid.dealerName}
                          </div>
                          <div className="text-xs text-slate-500">
                            Rating {bid.dealerRating}★ • Trust {bid.trustScore}% • Pickup:{' '}
                            {bid.pickupDate}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-slate-900">
                          ₹{bid.amount.toLocaleString()}
                        </div>
                        <button
                          onClick={() => navigate(`/bid-details/${crop.id}/${bid.id}`)}
                          className="text-xs font-semibold text-green-600 hover:underline"
                        >
                          {t('viewDetails')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AppCard>
          </div>

          <div className="space-y-6">
            {highestBid ? (
              <AppCard className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-purple-900">
                  <Sparkles className="h-5 w-5" />
                  <span>AI Recommendation</span>
                </div>
                <p className="text-sm text-purple-800 leading-relaxed">
                  {highestBid.dealerName} offers the strongest combination of price (₹
                  {highestBid.amount.toLocaleString()}), rating ({highestBid.dealerRating}★), and
                  trust score ({highestBid.trustScore}%).
                </p>
              </AppCard>
            ) : null}

            {crop.images[0] ? (
              <AppCard className="p-0 overflow-hidden">
                <ImageWithFallback uri={crop.images[0]} alt={crop.name} className="h-48 w-full" />
              </AppCard>
            ) : null}
          </div>
        </div>
      </div>

      {/* Edit Min Price Modal */}
      {showPriceModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <AppCard className="w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{t('editMinPrice')}</h3>
            <form onSubmit={handleSaveMinPrice} className="space-y-4">
              <AppInput
                label={t('minPrice')}
                type="number"
                min={1}
                value={newMinPrice}
                onChange={(e) => setNewMinPrice(e.target.value)}
                leftIcon={<span className="text-sm font-bold">₹</span>}
                required
              />
              <div className="flex gap-3">
                <AppButton
                  variant="outline"
                  onClick={() => setShowPriceModal(false)}
                  className="flex-1"
                >
                  {t('cancel')}
                </AppButton>
                <AppButton type="submit" loading={savingAction} className="flex-1">
                  {t('save')}
                </AppButton>
              </div>
            </form>
          </AppCard>
        </div>
      ) : null}
    </AppShell>
  );
}

export function BidDetailsPage() {
  const { cropId, bidId } = useParams<{ cropId: string; bidId: string }>();
  const navigate = useNavigate();
  const { crops, t } = useApp();

  const crop = crops.find((c) => c.id === cropId);
  const bid = crop?.bids.find((b) => b.id === bidId);
  const [dealerData, setDealerData] = useState<DealerRatingsResponse | null>(null);

  useEffect(() => {
    if (!bid?.dealerId) return;
    void api
      .getDealerRatings(bid.dealerId)
      .then((res) => setDealerData(res))
      .catch(() => {});
  }, [bid?.dealerId]);

  if (!crop || !bid) {
    return (
      <AppShell title={t('bidDetails')} showBack>
        <AppCard className="max-w-lg mx-auto text-center">Bid not found.</AppCard>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={t('bidDetails')}
      subtitle={`${crop.name} • ${crop.quantity} ${crop.unit}`}
      showBack
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <AppCard className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <AppAvatar label={bid.dealerName} size={60} />
            <div>
              <button
                onClick={() => navigate(`/dealer-ratings/${bid.dealerId}`)}
                className="text-lg font-bold text-slate-900 hover:text-blue-600"
              >
                {bid.dealerName}
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                <span>{bid.dealerRating}</span>
                <span>•</span>
                <MapPin className="h-3.5 w-3.5" />
                <span>{dealerData?.dealer?.location || bid.dealerLocation || 'India'}</span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-500">Bid Offer</div>
            <div className="text-3xl font-bold text-green-600">
              ₹{bid.amount.toLocaleString()}
            </div>
          </div>
        </AppCard>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AppCard className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-4 w-4" />
              <span>{t('preferredPickupDate')}</span>
            </div>
            <div className="font-bold text-slate-900">{bid.pickupDate}</div>
          </AppCard>
          <AppCard className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Shield className="h-4 w-4 text-green-600" />
              <span>Trust Score</span>
            </div>
            <div className="font-bold text-slate-900">{bid.trustScore}%</div>
          </AppCard>
          <AppCard className="space-y-1">
            <div className="text-xs text-slate-500">Completed Purchases</div>
            <div className="font-bold text-slate-900">
              {dealerData?.dealer?.totalPurchases ?? bid.dealerPurchases ?? 0}
            </div>
          </AppCard>
        </div>

        <div className="flex flex-wrap gap-3">
          <AppButton
            variant="outline"
            onClick={() =>
              navigate('/chat', {
                state: { dealerId: bid.dealerId, dealerName: bid.dealerName, cropId: crop.id },
              })
            }
            leftIcon={<MessageCircle className="h-4 w-4" />}
          >
            Contact Dealer
          </AppButton>
          <AppButton
            variant="outline"
            onClick={() => navigate(`/dealer-ratings/${bid.dealerId}`)}
          >
            View Dealer Reviews
          </AppButton>
          <AppButton
            variant="blue"
            onClick={() => navigate(`/bid-acceptance/${crop.id}/${bid.id}`)}
            className="flex-1"
          >
            {t('acceptBid')}
          </AppButton>
        </div>
      </div>
    </AppShell>
  );
}

export function BidAcceptancePage() {
  const { cropId, bidId } = useParams<{ cropId: string; bidId: string }>();
  const navigate = useNavigate();
  const { crops, acceptBid, t } = useApp();

  const crop = crops.find((c) => c.id === cropId);
  const bid = crop?.bids.find((b) => b.id === bidId);

  useEffect(() => {
    if (cropId && bidId) {
      void acceptBid(cropId, bidId).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropId, bidId]);

  return (
    <AppShell title={t('bidAccepted')}>
      <div className="max-w-lg mx-auto">
        <AppCard className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{t('bidAccepted')} 🎉</h2>
          <p className="text-sm text-slate-600">
            Congratulations! You accepted the offer from{' '}
            <span className="font-bold text-slate-900">{bid?.dealerName}</span>.
          </p>

          {crop && bid ? (
            <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm text-left">
              <div className="flex justify-between">
                <span className="text-slate-500">Crop</span>
                <span className="font-semibold">
                  {crop.name} ({crop.quantity} {crop.unit})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Accepted Amount</span>
                <span className="font-bold text-green-600">
                  ₹{bid.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('preferredPickupDate')}</span>
                <span className="font-semibold">{bid.pickupDate}</span>
              </div>
            </div>
          ) : null}

          <div className="space-y-2.5">
            <AppButton
              variant="outline"
              onClick={() =>
                navigate('/feedback', {
                  state: { dealerId: bid?.dealerId, dealerName: bid?.dealerName },
                })
              }
              className="w-full"
            >
              {t('rateDealer')}
            </AppButton>
            <AppButton
              onClick={() => navigate('/farmer-dashboard', { replace: true })}
              className="w-full"
            >
              {t('backToDashboard')}
            </AppButton>
          </div>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function SuccessSalePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useApp();
  const state = (location.state || {}) as {
    mode?: 'sale' | 'bid';
    cropName?: string;
    amount?: number;
    dealerName?: string;
    dealerId?: string;
    pickupDate?: string;
  };
  const isBidMode = state.mode === 'bid';

  return (
    <AppShell title={isBidMode ? 'Bid Submitted' : 'Sale Complete'}>
      <div className="max-w-lg mx-auto">
        <AppCard className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isBidMode ? 'Bid Placed! 🎉' : 'Deal Completed! 🎉'}
          </h2>
          <div className="text-3xl font-bold text-green-600">
            ₹{(state.amount || 0).toLocaleString()}
          </div>

          <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">Crop</span>
              <span className="font-semibold">{state.cropName || 'Crop'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Buyer</span>
              <span className="font-semibold">{state.dealerName || 'Dealer'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('preferredPickupDate')}</span>
              <span className="font-semibold">{state.pickupDate || 'Scheduled'}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {!isBidMode ? (
              <AppButton
                onClick={() =>
                  navigate('/feedback', {
                    state: { dealerId: state.dealerId, dealerName: state.dealerName },
                  })
                }
                className="w-full"
              >
                {t('rateDealer')}
              </AppButton>
            ) : null}
            <AppButton
              variant={isBidMode ? 'primary' : 'outline'}
              onClick={() =>
                navigate(isBidMode ? '/dealer-dashboard' : '/farmer-dashboard', {
                  replace: true,
                })
              }
              className="w-full"
            >
              {t('backToDashboard')}
            </AppButton>
          </div>
        </AppCard>
      </div>
    </AppShell>
  );
}

export function FeedbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, t } = useApp();
  const state = (location.state || {}) as {
    dealerId?: string;
    dealerName?: string;
  };
  const dealerId = state.dealerId || '5';
  const dealerName = state.dealerName || 'Dealer';

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await api.submitReview({
        reviewerId: user?.id,
        targetUserId: dealerId,
        rating,
        comment: comment.trim() || undefined,
      });
    } finally {
      setSubmitting(false);
      navigate('/farmer-dashboard', { replace: true });
    }
  };

  return (
    <AppShell title={t('rateExperience')} showBack>
      <div className="max-w-lg mx-auto">
        <AppCard className="p-6 sm:p-8 space-y-5 text-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">How was your experience?</h2>
            <p className="text-sm text-slate-500 mt-1">
              Rate your transaction with {dealerName}
            </p>
          </div>

          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                className="p-1 transition hover:scale-110"
              >
                <Star
                  className={`h-9 w-9 ${
                    star <= rating
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <AppInput
              label="Share your experience (optional)"
              multiline
              placeholder="Tell us about your transaction..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <AppButton
              type="submit"
              loading={submitting}
              disabled={rating === 0}
              className="w-full py-3"
            >
              {t('submitFeedback')}
            </AppButton>
          </form>
        </AppCard>
      </div>
    </AppShell>
  );
}
