import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  AppNotification,
  Bid,
  Crop,
  Language,
  User,
} from '../data/mockData';
import { translate, TranslationKey } from '../i18n/translations';
import { api, setApiAuthToken } from '../services/api';

const TOKEN_KEY = 'agribid_auth_token';

async function saveToken(token: string | null) {
  setApiAuthToken(token);
  try {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {
    // SecureStore unavailable on web; in-memory token already updated
  }
}

async function loadToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  setSession: (user: User, token?: string | null) => Promise<void>;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isAuthenticated: boolean;
  logout: () => void;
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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function hydrateCropDates(crop: Crop): Crop {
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

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [language, setLanguageState] = useState<Language>('en');
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const isAuthenticated = user !== null;

  const refreshCrops = useCallback(async () => {
    setLoadingCrops(true);
    try {
      const res = await api.getCrops();
      setCrops((res.crops || []).map(hydrateCropDates));
    } catch {
      // Keep current crops if request fails
    } finally {
      setLoadingCrops(false);
    }
  }, []);

  const refreshNotifications = useCallback(
    async (targetUserId?: string) => {
      const uid = targetUserId || user?.id;
      if (!uid) return;
      try {
        const res = await api.getNotifications(uid);
        setNotifications(
          (res.notifications || []).map((n) => ({
            ...n,
            timestamp: new Date(n.timestamp),
          }))
        );
      } catch {
        // Keep current notifications if request fails
      }
    },
    [user?.id]
  );

  useEffect(() => {
    const bootstrap = async () => {
      const token = await loadToken();
      if (token) {
        setApiAuthToken(token);
        try {
          const meRes = await api.getMe();
          if (meRes.user) {
            setUserState(meRes.user);
            if (meRes.user.language) {
              setLanguageState(meRes.user.language);
            }
            void refreshNotifications(meRes.user.id);
          }
        } catch {
          await saveToken(null);
        }
      }
      await refreshCrops();
    };
    void bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setUser = (nextUser: User | null) => {
    setUserState(nextUser);
    if (nextUser?.id) {
      if (nextUser.language) {
        setLanguageState(nextUser.language);
      }
      void refreshNotifications(nextUser.id);
      void refreshCrops();
    } else {
      setNotifications([]);
    }
  };

  const setSession = async (nextUser: User, token?: string | null) => {
    if (token) {
      await saveToken(token);
    }
    setUser(nextUser);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (user?.id) {
      void api.updateProfile({ language: lang }).catch(() => {});
    }
  };

  const t = useCallback(
    (key: TranslationKey) => translate(language, key),
    [language]
  );

  const logout = () => {
    void saveToken(null);
    setUserState(null);
    setNotifications([]);
  };

  const addCrop = async (crop: Crop) => {
    const res = await api.createCrop({
      name: crop.name,
      category: crop.category,
      quantity: crop.quantity,
      unit: crop.unit,
      images: crop.images,
      qualityGrade: crop.qualityGrade,
      qualityScore: crop.qualityScore,
      estimatedPrice: crop.estimatedPrice,
      minPrice: crop.minPrice,
      location: crop.location,
    });
    if (res.crop) {
      setCrops((prev) => [hydrateCropDates(res.crop), ...prev]);
    }
  };

  const updateCrop = async (id: string, updatedCrop: Partial<Crop>) => {
    const res = await api.updateCrop(id, updatedCrop);
    if (res.crop) {
      const hydrated = hydrateCropDates(res.crop);
      setCrops((prev) => prev.map((c) => (c.id === id ? hydrated : c)));
    }
  };

  const addBid = async (cropId: string, bid: Bid) => {
    await api.placeBid(cropId, {
      amount: bid.amount,
      pickupDate: bid.pickupDate,
    });
    await refreshCrops();
    if (user?.id) {
      await refreshNotifications(user.id);
    }
  };

  const updateBid = async (
    cropId: string,
    bidId: string,
    amount: number,
    pickupDate: string
  ) => {
    await api.updateBid(cropId, bidId, { amount, pickupDate });
    await refreshCrops();
  };

  const withdrawBid = async (cropId: string, bidId: string) => {
    await api.withdrawBid(cropId, bidId);
    await refreshCrops();
  };

  const acceptBid = async (cropId: string, bidId: string) => {
    await api.acceptBid(cropId, bidId);
    await refreshCrops();
    if (user?.id) {
      await refreshNotifications(user.id);
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (user?.id) {
      await api.markAllNotificationsRead(user.id).catch(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        setSession,
        language,
        setLanguage,
        t,
        isAuthenticated,
        logout,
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
