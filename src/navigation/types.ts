import { UserRole } from '../data/mockData';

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

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Onboarding: undefined;
  LanguageSelection: undefined;
  RoleSelection: undefined;
  Login: { role?: UserRole } | undefined;
  Signup: { role?: UserRole } | undefined;
  OTPVerification: { mobile?: string; role?: UserRole; demoOtp?: string } | undefined;
  FarmerProfileSetup: undefined;
  VerificationUpload: undefined;
  FarmerDashboard: undefined;
  AddCrop: undefined;
  CropImageUpload: CropDraftPayload;
  AICropAnalysis: CropDraftPayload;
  CropDetailsPreview: CropDraftPayload;
  PublishCrop: CropDraftPayload;
  LiveBidding: { id: string };
  DealerDashboard: undefined;
  CropMarketplaceDetail: { id: string };
  PlaceBid: {
    id: string;
    existingBid?: { id: string; amount: number; pickupDate: string };
  };
  Notifications: undefined;
  Chat: { dealerId?: string; dealerName?: string; cropId?: string } | undefined;
  Analytics: { variant?: 'farmer' | 'dealer' } | undefined;
  Settings: { section?: 'main' | 'privacy' | 'help' } | undefined;
  Profile: { editMode?: boolean } | undefined;
  SuccessSale:
    | {
        mode?: 'sale' | 'bid';
        cropName?: string;
        amount?: number;
        dealerName?: string;
        dealerId?: string;
        pickupDate?: string;
      }
    | undefined;
  Feedback: { dealerId?: string; dealerName?: string } | undefined;
  BidDetails: { cropId: string; bidId: string };
  BidAcceptance: { cropId: string; bidId: string };
  AIMarketInsights: undefined;
  DealerRatings: { id: string };
};
