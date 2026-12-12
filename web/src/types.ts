export type UserRole = 'farmer' | 'dealer';
export type Language = 'en' | 'ta' | 'hi';

export interface User {
  id: string;
  name: string;
  mobile: string;
  role: UserRole | null;
  profilePhoto?: string;
  farmLocation?: string;
  mainCrops?: string[];
  verified?: boolean;
  rating?: number;
  reviewCount?: number;
  language?: Language;
}

export interface Bid {
  id: string;
  dealerId: string;
  dealerName: string;
  dealerMobile?: string;
  dealerRating: number;
  dealerLocation?: string;
  dealerPurchases?: number;
  amount: number;
  pickupDate: string;
  timestamp: string | Date;
  trustScore: number;
}

export interface Crop {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  images: string[];
  qualityGrade: string;
  qualityScore: number;
  freshness?: string;
  colorQuality?: string;
  defectsNote?: string;
  estimatedPrice: number;
  minPrice: number;
  farmerId: string;
  farmerName: string;
  farmerMobile?: string;
  location: string;
  status: 'draft' | 'live' | 'sold' | 'completed';
  biddingEndsAt?: string | Date | null;
  postedAt: string | Date;
  bids: Bid[];
}

export interface Dealer {
  id: string;
  name: string;
  rating: number;
  totalPurchases: number;
  location: string;
  trustScore: number;
  verified: boolean;
}

export interface AppNotification {
  id: string;
  type: 'bid' | 'accepted' | 'pickup' | 'message';
  title: string;
  message: string;
  timestamp: string | Date;
  read: boolean;
}

export interface CropDraftPayload {
  cropName: string;
  quantity: string;
  category: string;
  unit: string;
  images?: string[];
  qualityScore?: number;
  qualityGrade?: string;
  minPrice?: number;
  estimatedPrice?: number;
}

export const cropImages: Record<string, string> = {
  Wheat:
    'https://images.unsplash.com/photo-1560340325-e71cad0e133a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGVhdCUyMGdyYWluJTIwaGFydmVzdCUyMGNsb3NlfGVufDF8fHx8MTc4MTExNjk0M3ww&ixlib=rb-4.1.0&q=80&w=1080',
  Rice:
    'https://images.unsplash.com/photo-1728895604559-a4e16081504e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyaWNlJTIwcGFkZHklMjBmaWVsZCUyMGhhcnZlc3R8ZW58MXx8fHwxNzgxMTE2OTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  Tomatoes:
    'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHRvbWF0b2VzJTIwdmVnZXRhYmxlcyUyMG1hcmtldHxlbnwxfHx8fDE3ODExMTY5NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
};

export const cropCategories = [
  'Grain',
  'Vegetable',
  'Fruit',
  'Pulses',
  'Spices',
  'Oil Seeds',
  'Cotton',
  'Sugarcane',
];

export const qualityGrades = ['A+', 'A', 'B+', 'B', 'C'];
