import React, { createContext, useContext, useState, ReactNode } from 'react';

type UserRole = 'farmer' | 'dealer' | 'admin' | null;
type Language = 'en' | 'ta' | 'hi';

interface User {
  id: string;
  name: string;
  mobile: string;
  role: UserRole;
  profilePhoto?: string;
  farmLocation?: string;
  mainCrops?: string[];
  verified?: boolean;
  rating?: number;
}

interface Crop {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  images: string[];
  qualityGrade: string;
  qualityScore: number;
  estimatedPrice: number;
  minPrice: number;
  farmerId: string;
  farmerName: string;
  location: string;
  status: 'draft' | 'live' | 'sold' | 'completed';
  postedAt: Date;
  bids: Bid[];
}

interface Bid {
  id: string;
  dealerId: string;
  dealerName: string;
  dealerRating: number;
  amount: number;
  pickupDate: string;
  timestamp: Date;
  trustScore: number;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  isAuthenticated: boolean;
  login: (mobile: string, password: string) => void;
  logout: () => void;
  crops: Crop[];
  addCrop: (crop: Crop) => void;
  updateCrop: (id: string, crop: Partial<Crop>) => void;
  addBid: (cropId: string, bid: Bid) => void;
  acceptBid: (cropId: string, bidId: string) => void;
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
}

interface Notification {
  id: string;
  type: 'bid' | 'accepted' | 'pickup' | 'message';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [crops, setCrops] = useState<Crop[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const isAuthenticated = user !== null;

  const login = (mobile: string, password: string) => {
    // Mock login - in real app would verify credentials
    const mockUser: User = {
      id: '1',
      name: 'Rajesh Kumar',
      mobile: mobile,
      role: 'farmer',
      verified: true,
      rating: 4.5
    };
    setUser(mockUser);
  };

  const logout = () => {
    setUser(null);
  };

  const addCrop = (crop: Crop) => {
    setCrops([...crops, crop]);
  };

  const updateCrop = (id: string, updatedCrop: Partial<Crop>) => {
    setCrops(crops.map(crop => 
      crop.id === id ? { ...crop, ...updatedCrop } : crop
    ));
  };

  const addBid = (cropId: string, bid: Bid) => {
    setCrops(crops.map(crop => 
      crop.id === cropId 
        ? { ...crop, bids: [...crop.bids, bid] }
        : crop
    ));
    
    // Add notification
    if (user?.role === 'farmer') {
      addNotification({
        id: Date.now().toString(),
        type: 'bid',
        title: 'New Bid Received',
        message: `${bid.dealerName} placed a bid of ₹${bid.amount}`,
        timestamp: new Date(),
        read: false
      });
    }
  };

  const acceptBid = (cropId: string, bidId: string) => {
    setCrops(crops.map(crop => 
      crop.id === cropId 
        ? { ...crop, status: 'sold' as const }
        : crop
    ));
  };

  const addNotification = (notification: Notification) => {
    setNotifications([notification, ...notifications]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        language,
        setLanguage,
        isAuthenticated,
        login,
        logout,
        crops,
        addCrop,
        updateCrop,
        addBid,
        acceptBid,
        notifications,
        addNotification
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
