import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  MapPin,
  Phone,
  Shield,
  Smartphone,
  Sprout,
  Store,
  Tractor,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  ImageWithFallback,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Language, UserRole } from '../types';
import { uploadImageFile } from '../utils/uploadHelper';

function AuthLayout({
  children,
  wide = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className={`w-full ${wide ? 'max-w-3xl' : 'max-w-md'}`}>{children}</div>
    </div>
  );
}

export function SplashPage() {
  const { user, authReady, t } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    const timer = setTimeout(() => {
      if (user?.role === 'farmer') navigate('/farmer-dashboard', { replace: true });
      else if (user?.role === 'dealer') navigate('/dealer-dashboard', { replace: true });
      else navigate('/welcome', { replace: true });
    }, 900);
    return () => clearTimeout(timer);
  }, [authReady, user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 to-emerald-700 flex flex-col items-center justify-center text-white p-6">
      <div className="h-24 w-24 rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-lg mb-6 animate-pulse">
        <Sprout className="h-12 w-12 text-white" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight">{t('appName')}</h1>
      <p className="mt-2 text-green-100 text-sm sm:text-base">{t('tagline')}</p>
    </div>
  );
}

export function WelcomePage() {
  const { t } = useApp();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="relative h-64 sm:h-80 lg:h-[520px]">
          <ImageWithFallback
            uri="https://images.unsplash.com/photo-1560493676-04071c5f467b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
            alt="AgriBid Farm"
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold text-green-700 shadow">
            <Sprout className="h-4 w-4" />
            <span>{t('appName')}</span>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <AppBadge label={t('tagline')} variant="green" />
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            {t('welcomeTitle')}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {t('welcomeSubtitle')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <AppButton
              onClick={() => navigate('/onboarding')}
              className="w-full py-3.5 text-base"
              rightIcon={<ChevronRight className="h-5 w-5" />}
            >
              {t('getStarted')}
            </AppButton>
            <AppButton
              variant="outline"
              onClick={() => navigate('/role-selection')}
              className="w-full py-3.5 text-base"
            >
              {t('login')}
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const { t } = useApp();
  const navigate = useNavigate();

  const slides = [
    {
      image:
        'https://images.unsplash.com/photo-1535379453347-1ffd615e2e08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      title: 'Upload your crops easily',
      desc: 'Simply add photos and details of your harvest in minutes',
    },
    {
      image:
        'https://images.unsplash.com/photo-1642522029691-029b5a432954?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      title: 'Dealers compete to offer best price',
      desc: 'Multiple verified dealers bid on your crops in real-time',
    },
    {
      image:
        'https://images.unsplash.com/photo-1672380135241-c024f7fbfa13?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      title: 'Choose best dealer and sell directly',
      desc: 'Select the best offer and complete the sale with confidence',
    },
  ];

  const slide = slides[slideIdx];

  return (
    <AuthLayout wide>
      <AppCard className="p-0 overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <button
            onClick={() => setSlideIdx((p) => Math.max(0, p - 1))}
            disabled={slideIdx === 0}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => navigate('/language')}
            className="text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            {t('skip')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <ImageWithFallback uri={slide.image} alt={slide.title} className="h-64 md:h-96 w-full" />
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex gap-2">
                {slides.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIdx ? 'w-8 bg-green-600' : 'w-2 bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{slide.title}</h2>
              <p className="text-slate-600 text-sm leading-relaxed">{slide.desc}</p>
            </div>

            <AppButton
              onClick={() =>
                slideIdx < slides.length - 1
                  ? setSlideIdx((p) => p + 1)
                  : navigate('/language')
              }
              className="w-full py-3"
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              {slideIdx === slides.length - 1 ? t('getStarted') : t('next')}
            </AppButton>
          </div>
        </div>
      </AppCard>
    </AuthLayout>
  );
}

export function LanguageSelectionPage() {
  const { language, setLanguage, user, t } = useApp();
  const navigate = useNavigate();

  const languages: { code: Language; name: string; nativeName: string }[] = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
  ];

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">{t('selectLanguage')}</h1>
          <p className="text-sm text-slate-500">{t('chooseLanguage')}</p>
        </div>

        <div className="space-y-3">
          {languages.map((lang) => {
            const selected = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`w-full flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                  selected
                    ? 'border-green-600 bg-green-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">{lang.nativeName}</div>
                  <div className="text-xs text-slate-500">{lang.name}</div>
                </div>
                {selected ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-white">
                    <Check className="h-4 w-4" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <AppButton
          onClick={() => (user ? navigate(-1) : navigate('/role-selection'))}
          className="w-full py-3"
        >
          {t('continue')}
        </AppButton>
      </AppCard>
    </AuthLayout>
  );
}

export function RoleSelectionPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const { t } = useApp();
  const navigate = useNavigate();

  const roles: { id: UserRole; name: string; desc: string; icon: React.ReactNode }[] = [
    {
      id: 'farmer',
      name: t('farmer'),
      desc: t('farmerDesc'),
      icon: <Tractor className="h-6 w-6" />,
    },
    {
      id: 'dealer',
      name: t('dealer'),
      desc: t('dealerDesc'),
      icon: <Store className="h-6 w-6" />,
    },
  ];

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">{t('selectRole')}</h1>
          <p className="text-sm text-slate-500">{t('chooseRole')}</p>
        </div>

        <div className="space-y-3">
          {roles.map((r) => {
            const selected = selectedRole === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedRole(r.id)}
                className={`w-full flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                  selected
                    ? 'border-green-600 bg-green-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                    selected ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {r.icon}
                </div>
                <div>
                  <div className="font-bold text-slate-900">{r.name}</div>
                  <div className="text-xs text-slate-500">{r.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <AppButton
          disabled={!selectedRole}
          onClick={() => navigate(`/login?role=${selectedRole}`)}
          className="w-full py-3"
        >
          {t('continue')}
        </AppButton>
      </AppCard>
    </AuthLayout>
  );
}

export function LoginPage() {
  const [tab, setTab] = useState<'password' | 'otp'>('password');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setSession, language, t } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const roleParam = new URLSearchParams(location.search).get('role') as UserRole | null;
  const role: UserRole = roleParam || 'farmer';

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile.trim() || !password) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({
        mobile: mobile.trim(),
        password,
        role,
        language,
      });
      setSession(res.user, res.token);
      if (res.user.role === 'farmer') navigate('/farmer-dashboard', { replace: true });
      else navigate('/dealer-dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to login');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.sendOtp(mobile.trim());
      navigate('/otp-verification', {
        state: { mobile: mobile.trim(), role, demoOtp: res.demoOtp },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow">
            <Sprout className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t('welcomeBack')}</h1>
          <p className="text-sm text-slate-500">
            {t('loginSubtitle')} ({role})
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('password')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              tab === 'password' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            {t('password')}
          </button>
          <button
            type="button"
            onClick={() => setTab('otp')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              tab === 'otp' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            {t('otp')}
          </button>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form
          onSubmit={tab === 'password' ? handlePasswordLogin : handleSendOtp}
          className="space-y-4"
        >
          <AppInput
            label={t('mobileNumber')}
            type="tel"
            placeholder={t('enterMobile')}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            leftIcon={<Phone className="h-4 w-4" />}
            required
          />

          {tab === 'password' ? (
            <AppInput
              label={t('password')}
              type="password"
              placeholder={t('enterPassword')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              required
            />
          ) : null}

          <AppButton type="submit" loading={loading} className="w-full py-3">
            {tab === 'password' ? t('login') : t('sendOtp')}
          </AppButton>
        </form>

        <div className="text-center text-sm text-slate-600">
          {t('dontHaveAccount')}{' '}
          <button
            onClick={() => navigate(`/signup?role=${role}`)}
            className="font-semibold text-green-600 hover:underline"
          >
            {t('signup')}
          </button>
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/role-selection')}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Switch Role
          </button>
        </div>
      </AppCard>
    </AuthLayout>
  );
}

export function SignupPage() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setSession, language, t } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const roleParam = new URLSearchParams(location.search).get('role') as UserRole | null;
  const role: UserRole = roleParam === 'dealer' ? 'dealer' : 'farmer';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim() || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.signup({
        name: name.trim(),
        mobile: mobile.trim(),
        password,
        address: address.trim(),
        role,
        language,
      });
      setSession(res.user, res.token);
      if (role === 'farmer') navigate('/farmer-profile-setup', { replace: true });
      else navigate('/dealer-dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">{t('createAccount')}</h1>
          <p className="text-sm text-slate-500 capitalize">{role} registration</p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <AppInput
            label={t('fullName')}
            placeholder="Enter full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<UserIcon className="h-4 w-4" />}
            required
          />
          <AppInput
            label={t('mobileNumber')}
            type="tel"
            placeholder={t('enterMobile')}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            leftIcon={<Phone className="h-4 w-4" />}
            required
          />
          <AppInput
            label={t('password')}
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />
          <AppInput
            label={t('address')}
            placeholder="Village / Town / City"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            leftIcon={<MapPin className="h-4 w-4" />}
          />

          <AppButton type="submit" loading={loading} className="w-full py-3 mt-2">
            {t('createAccount')}
          </AppButton>
        </form>

        <div className="text-center text-sm text-slate-600">
          {t('alreadyHaveAccount')}{' '}
          <button
            onClick={() => navigate(`/login?role=${role}`)}
            className="font-semibold text-green-600 hover:underline"
          >
            {t('login')}
          </button>
        </div>
      </AppCard>
    </AuthLayout>
  );
}

export function OTPVerificationPage() {
  const location = useLocation();
  const state = (location.state || {}) as {
    mobile?: string;
    role?: UserRole;
    demoOtp?: string;
  };
  const mobile = state.mobile || '';
  const role: UserRole = state.role || 'farmer';

  const [otp, setOtp] = useState('');
  const [onScreenOtp, setOnScreenOtp] = useState<string | null>(
    state.demoOtp || null
  );
  const [resendTimer, setResendTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setSession, language, t } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleResend = async () => {
    if (!mobile) return;
    setError(null);
    try {
      const res = await api.sendOtp(mobile);
      setOnScreenOtp(res.demoOtp);
      setResendTimer(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP');
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.verifyOtp({ mobile, code: otp, role, language });
      if (res.user) {
        setSession(res.user, res.token);
      }
      if (role === 'farmer') navigate('/farmer-profile-setup', { replace: true });
      else navigate('/dealer-dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-5 shadow-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white">
          <Smartphone className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('verifyMobile')}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter the 6-digit OTP for {mobile || 'your mobile'}
          </p>
        </div>

        {onScreenOtp ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-3">
            <div className="text-xs font-medium text-green-700">Your Verification OTP</div>
            <div className="mt-1 text-2xl font-bold tracking-[0.35em] text-green-900">
              {onScreenOtp}
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 text-center text-2xl font-bold tracking-[0.5em] text-slate-900 focus:border-green-500 focus:bg-white focus:outline-none"
          />

          <AppButton
            type="submit"
            loading={loading}
            disabled={otp.length !== 6}
            className="w-full py-3"
          >
            {t('verifyContinue')}
          </AppButton>
        </form>

        <div className="text-sm text-slate-500">
          {resendTimer > 0 ? (
            <span>Resend available in {resendTimer}s</span>
          ) : (
            <button
              onClick={handleResend}
              className="font-semibold text-green-600 hover:underline"
            >
              {t('resendOtp')}
            </button>
          )}
        </div>
      </AppCard>
    </AuthLayout>
  );
}

export function FarmerProfileSetupPage() {
  const { user, setUser, t } = useApp();
  const navigate = useNavigate();

  const [photo, setPhoto] = useState(user?.profilePhoto || '');
  const [farmLocation, setFarmLocation] = useState(user?.farmLocation || '');
  const [mainCrops, setMainCrops] = useState<string[]>(user?.mainCrops || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cropChoices = ['Wheat', 'Rice', 'Tomatoes', 'Potatoes', 'Sugarcane', 'Cotton'];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setPhoto(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploading(false);
    }
  };

  const toggleCrop = (crop: string) => {
    setMainCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await api.updateProfile({
        farmLocation: farmLocation.trim(),
        profilePhoto: photo || undefined,
        mainCrops,
      });
      if (res.user) setUser(res.user);
      navigate('/verification-upload');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">{t('completeProfile')}</h1>
          <p className="text-sm text-slate-500">Help dealers trust and discover your harvest</p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex flex-col items-center gap-3">
            <AppAvatar label={user?.name || 'Farmer'} imageUri={photo} size={84} />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Camera className="h-4 w-4 text-green-600" />
              <span>{uploading ? 'Uploading...' : t('profilePhoto')}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          <AppInput
            label={t('farmLocation')}
            placeholder="District, State"
            value={farmLocation}
            onChange={(e) => setFarmLocation(e.target.value)}
            leftIcon={<MapPin className="h-4 w-4" />}
          />

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              {t('mainCrops')}
            </label>
            <div className="flex flex-wrap gap-2">
              {cropChoices.map((crop) => {
                const selected = mainCrops.includes(crop);
                return (
                  <button
                    type="button"
                    key={crop}
                    onClick={() => toggleCrop(crop)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                      selected
                        ? 'bg-green-600 border-green-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {crop}
                  </button>
                );
              })}
            </div>
          </div>

          <AppButton type="submit" loading={saving} className="w-full py-3">
            {t('continue')}
          </AppButton>
        </form>
      </AppCard>
    </AuthLayout>
  );
}

export function VerificationUploadPage() {
  const { setUser, t } = useApp();
  const navigate = useNavigate();

  const [docUrl, setDocUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setDocUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!docUrl) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.updateProfile({
        aadhaarUploaded: true,
        aadhaarDocUrl: docUrl,
      });
      if (res.user) setUser(res.user);
      navigate('/farmer-dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AppCard className="p-6 sm:p-8 space-y-5 shadow-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
          <Shield className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('verification')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('uploadAadhaarSub')}</p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 hover:border-green-500 hover:bg-green-50/40 transition">
          {docUrl ? (
            <>
              <CheckCircle2 className="h-10 w-10 text-green-600" />
              <span className="text-sm font-semibold text-green-700">
                {t('aadhaarUploaded')}
              </span>
            </>
          ) : (
            <>
              <Upload className="h-10 w-10 text-slate-400" />
              <span className="text-sm font-semibold text-slate-700">
                {uploading ? 'Uploading...' : t('uploadAadhaarCard')}
              </span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
        </label>

        <div className="space-y-2.5">
          <AppButton
            disabled={!docUrl || uploading}
            loading={submitting}
            onClick={handleSubmit}
            className="w-full py-3"
          >
            {t('submitVerification')}
          </AppButton>
          <AppButton
            variant="ghost"
            onClick={() => navigate('/farmer-dashboard', { replace: true })}
            className="w-full"
          >
            {t('skipForNow')}
          </AppButton>
        </div>
      </AppCard>
    </AuthLayout>
  );
}
