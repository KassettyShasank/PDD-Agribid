import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { translate, TranslationKey } from '../i18n/translations';
import { api, setApiAuthToken } from '../services/api';
import {
  AppNotification,
  Bid,
  Crop,
  CropDraftPayload,
  Language,
  User,
} from '../types';

const TOKEN_STORAGE_KEY = 'agribid_auth_token';
const LANG_STORAGE_KEY = 'agribid_language';

interface AppContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  authToken: string | null;
  authReady: boolean;
  setSession: (nextUser: User, token?: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  crops: Crop[];
  loadingCrops: boolean;
  refreshCrops: () => Promise<void>;
  addCrop: (crop: Crop) => Promise<void>;
  updateCrop: (id: string, crop: Partial<Crop>) => Promise<void>;
  addBid: (cropId: string, bid: Bid) => Promise<void>;
  updateBid: (
    cropId: string,
    bidId: string,
    amount: number,
    pickupDate: string
  ) => Promise<void>;
  withdrawBid: (cropId: string, bidId: string) => Promise<void>;
  acceptBid: (cropId: string, bidId: string) => Promise<void>;
  notifications: AppNotification[];
  refreshNotifications: (userId?: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  cropDraft: CropDraftPayload | null;
  setCropDraft: React.Dispatch<React.SetStateAction<CropDraftPayload | null>>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function hydrateCrop(crop: Crop): Crop {
  return {
    ...crop,
    postedAt: new Date(crop.postedAt),
    biddingEndsAt: crop.biddingEndsAt ? new Date(crop.biddingEndsAt) : null,
    bids: (crop.bids || []).map((b) => ({
      ...b,
      timestamp: new Date(b.timestamp),
    })),
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ta' || saved === 'hi') return saved;
    return 'en';
  });
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [cropDraft, setCropDraft] = useState<CropDraftPayload | null>(null);

  const t = useCallback(
    (key: TranslationKey) => translate(language, key),
    [language]
  );

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      if (user?.id) {
        void api.updateProfile({ language: lang }).catch(() => {});
      }
    },
    [user?.id]
  );

  const setSession = useCallback((nextUser: User, token?: string) => {
    if (token) {
      setAuthToken(token);
      setApiAuthToken(token);
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    setUser(nextUser);
    if (nextUser.language) {
      setLanguageState(nextUser.language);
      localStorage.setItem(LANG_STORAGE_KEY, nextUser.language);
    }
  }, []);

  const refreshCrops = useCallback(async () => {
    setLoadingCrops(true);
    try {
      const res = await api.getCrops();
      setCrops((res.crops || []).map(hydrateCrop));
    } catch (err) {
      console.warn('Could not load crops from API:', err);
    } finally {
      setLoadingCrops(false);
    }
  }, []);

  const refreshNotifications = useCallback(
    async (userId?: string) => {
      const targetId = userId || user?.id;
      if (!targetId) return;
      try {
        const res = await api.getNotifications(targetId);
        setNotifications(
          (res.notifications || []).map((n) => ({
            ...n,
            timestamp: new Date(n.timestamp),
          }))
        );
      } catch (err) {
        console.warn('Could not load notifications from API:', err);
      }
    },
    [user?.id]
  );

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (storedToken) {
          setAuthToken(storedToken);
          setApiAuthToken(storedToken);
          const res = await api.getMe();
          if (res.user) {
            setUser(res.user);
            if (res.user.language) {
              setLanguageState(res.user.language);
            }
          }
        }
      } catch {
        setApiAuthToken(null);
        setAuthToken(null);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } finally {
        setAuthReady(true);
      }
    };

    void restoreSession();
    void refreshCrops();
  }, [refreshCrops]);

  useEffect(() => {
    if (user?.id) {
      void refreshNotifications(user.id);
    } else {
      setNotifications([]);
    }
  }, [user?.id, refreshNotifications]);

  const addCrop = async (crop: Crop) => {
    const res = await api.createCrop({
      name: crop.name,
      category: crop.category,
      quantity: crop.quantity,
      unit: crop.unit,
      images: crop.images || [],
      qualityGrade: crop.qualityGrade || 'A',
      qualityScore: crop.qualityScore || 92,
      estimatedPrice: crop.estimatedPrice,
      minPrice: crop.minPrice,
      location: crop.location || user?.farmLocation || 'Not specified',
    });
    if (res.crop) {
      const hydrated = hydrateCrop(res.crop);
      setCrops((prev) => [hydrated, ...prev]);
    }
  };

  const updateCrop = async (id: string, updatedCrop: Partial<Crop>) => {
    const res = await api.updateCrop(id, updatedCrop);
    if (res.crop) {
      const hydrated = hydrateCrop(res.crop);
      setCrops((prev) => prev.map((c) => (c.id === id ? hydrated : c)));
    } else {
      setCrops((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updatedCrop } : c))
      );
    }
  };

  const addBid = async (cropId: string, bid: Bid) => {
    const res = await api.placeBid(cropId, {
      amount: bid.amount,
      pickupDate: bid.pickupDate,
    });
    const savedBid: Bid = res.bid
      ? { ...res.bid, timestamp: new Date(res.bid.timestamp) }
      : bid;

    setCrops((prev) =>
      prev.map((crop) => {
        if (crop.id !== cropId) return crop;
        const filtered = crop.bids.filter((b) => b.id !== savedBid.id);
        return { ...crop, bids: [savedBid, ...filtered] };
      })
    );
  };

  const updateBid = async (
    cropId: string,
    bidId: string,
    amount: number,
    pickupDate: string
  ) => {
    const res = await api.updateBid(cropId, bidId, { amount, pickupDate });
    setCrops((prev) =>
      prev.map((crop) => {
        if (crop.id !== cropId) return crop;
        return {
          ...crop,
          bids: crop.bids.map((b) =>
            b.id === bidId
              ? {
                  ...b,
                  amount: res.bid?.amount ?? amount,
                  pickupDate: res.bid?.pickupDate ?? pickupDate,
                }
              : b
          ),
        };
      })
    );
  };

  const withdrawBid = async (cropId: string, bidId: string) => {
    await api.withdrawBid(cropId, bidId);
    setCrops((prev) =>
      prev.map((crop) => {
        if (crop.id !== cropId) return crop;
        return {
          ...crop,
          bids: crop.bids.filter((b) => b.id !== bidId),
        };
      })
    );
  };

  const acceptBid = async (cropId: string, _bidId: string) => {
    await api.acceptBid(cropId, _bidId);
    setCrops((prev) =>
      prev.map((crop) =>
        crop.id === cropId ? { ...crop, status: 'sold' } : crop
      )
    );
    if (user?.id) {
      void refreshNotifications(user.id);
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (user?.id) {
      await api.markAllNotificationsRead(user.id).catch(() => {});
    }
  };

  const logout = () => {
    setApiAuthToken(null);
    setAuthToken(null);
    setUser(null);
    setNotifications([]);
    setCropDraft(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        authToken,
        authReady,
        setSession,
        language,
        setLanguage,
        t,
        crops,
        loadingCrops,
        refreshCrops,
        addCrop,
        updateCrop,
        addBid,
        updateBid,
        withdrawBid,
        acceptBid,
        notifications,
        refreshNotifications,
        markAllNotificationsRead,
        cropDraft,
        setCropDraft,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
