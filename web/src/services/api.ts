import {
  AppNotification,
  Bid,
  Crop,
  Dealer,
  Language,
  User,
  UserRole,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let authToken: string | null = null;

export function setApiAuthToken(token: string | null): void {
  authToken = token;
}

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export interface AnalyticsResponse {
  summary: {
    totalAmount: number;
    totalCount: number;
    avgRating: number;
    bestSellingCrop: string;
  };
  monthlyEarnings: { label: string; value: number }[];
  salesTrend: { label: string; value: number }[];
  bestSellingCrops: { name: string; sales: number; earnings: number }[];
  recentSales: {
    id: string;
    cropName: string;
    quantity: number;
    unit: string;
    finalAmount: number;
    buyerName: string;
    createdAt: string;
  }[];
  recommendations: {
    cropName: string;
    currentPrice: number;
    demandPct: number;
  }[];
}

export interface MarketInsightsResponse {
  days: string[];
  series: { key: string; label: string; color: string; values: number[] }[];
  trending: {
    cropName: string;
    firstPrice: number;
    latestPrice: number;
    forecastPrice: number;
    demandPct: number;
  }[];
  highDemand: { name: string; bidCount: number }[];
}

export interface DealerRatingsResponse {
  dealer: Dealer | null;
  ratingDistribution: { stars: number; count: number; percentage: number }[];
  reviews: {
    id: string;
    farmerName: string;
    rating: number;
    comment: string;
    helpfulCount: number;
    verified: boolean;
    createdAt: string;
  }[];
  previousTransactions: {
    id: string;
    cropName: string;
    quantity: number;
    unit: string;
    finalAmount: number;
    pickupDate: string;
    createdAt: string;
  }[];
}

export interface ChatMessageDto {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((init?.headers as Record<string, string>) || {}),
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });

    if (!res.ok) {
      let message = `Request failed (${res.status})`;
      try {
        const errJson = (await res.json()) as { error?: string };
        if (errJson?.error) message = errJson.error;
      } catch {
        const text = await res.text();
        if (text) message = text;
      }
      throw new Error(message);
    }

    return (await res.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  baseUrl: API_BASE_URL,

  getMe: () => request<{ user: User }>('/api/auth/me'),

  login: (payload: {
    mobile: string;
    password: string;
    role?: UserRole | null;
    language?: Language;
  }) =>
    request<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  signup: (payload: {
    name: string;
    mobile: string;
    password: string;
    address?: string;
    role?: UserRole | null;
    language?: Language;
  }) =>
    request<{ user: User; token: string }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendOtp: (mobile: string) =>
    request<{ sent: boolean; demoOtp: string }>('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    }),

  verifyOtp: (payload: {
    mobile: string;
    code: string;
    role?: UserRole | null;
    language?: Language;
  }) =>
    request<{ verified: boolean; user: User | null; token?: string }>(
      '/api/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateProfile: (payload: {
    userId?: string;
    name?: string;
    farmLocation?: string;
    profilePhoto?: string;
    mainCrops?: string[];
    aadhaarUploaded?: boolean;
    aadhaarDocUrl?: string;
    language?: Language;
  }) =>
    request<{ user: User | null }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  uploadImage: (payload: { base64: string; mimeType?: string }) =>
    request<{ url: string; fileName: string }>('/api/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCrops: () => request<{ crops: Crop[] }>('/api/crops'),

  createCrop: (payload: {
    farmerId?: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    images: string[];
    qualityGrade: string;
    qualityScore: number;
    estimatedPrice: number;
    minPrice: number;
    location: string;
  }) =>
    request<{ crop: Crop }>('/api/crops', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCrop: (id: string, payload: Partial<Crop>) =>
    request<{ crop: Crop }>(`/api/crops/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  placeBid: (
    cropId: string,
    payload: { dealerId?: string; amount: number; pickupDate: string }
  ) =>
    request<{ bid: Bid }>(`/api/crops/${cropId}/bids`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBid: (
    cropId: string,
    bidId: string,
    payload: { amount: number; pickupDate: string }
  ) =>
    request<{ bid: { id: string; amount: number; pickupDate: string } }>(
      `/api/crops/${cropId}/bids/${bidId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),

  withdrawBid: (cropId: string, bidId: string) =>
    request<{ withdrawn: boolean; bidId: string }>(
      `/api/crops/${cropId}/bids/${bidId}`,
      { method: 'DELETE' }
    ),

  acceptBid: (cropId: string, bidId: string) =>
    request<{ accepted: boolean }>(`/api/crops/${cropId}/bids/${bidId}/accept`, {
      method: 'POST',
    }),

  getNotifications: (userId: string) =>
    request<{ notifications: AppNotification[] }>(
      `/api/notifications?userId=${encodeURIComponent(userId)}`
    ),

  markAllNotificationsRead: (userId: string) =>
    request<{ ok: boolean }>('/api/notifications/read-all', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  getAnalytics: (userId: string, role: string) =>
    request<AnalyticsResponse>(
      `/api/analytics?userId=${encodeURIComponent(userId)}&role=${encodeURIComponent(role)}`
    ),

  getMarketInsights: () =>
    request<MarketInsightsResponse>('/api/market-insights'),

  getDealerRatings: (dealerId: string) =>
    request<DealerRatingsResponse>(
      `/api/dealers/${encodeURIComponent(dealerId)}/ratings`
    ),

  markReviewHelpful: (reviewId: string) =>
    request<{ ok: boolean }>(
      `/api/reviews/${encodeURIComponent(reviewId)}/helpful`,
      { method: 'POST' }
    ),

  submitReview: (payload: {
    reviewerId?: string;
    targetUserId?: string;
    rating: number;
    comment?: string;
  }) =>
    request<{ id: string }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getChat: (userA: string, userB: string) =>
    request<{
      partnerName: string;
      partnerMobile?: string;
      messages: ChatMessageDto[];
    }>(`/api/chat?userA=${encodeURIComponent(userA)}&userB=${encodeURIComponent(userB)}`),

  sendChat: (payload: {
    senderId?: string;
    receiverId?: string;
    cropId?: string;
    text: string;
  }) =>
    request<{ message: ChatMessageDto }>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
