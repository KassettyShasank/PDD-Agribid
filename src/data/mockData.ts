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
  timestamp: Date;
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
  biddingEndsAt?: Date | string | null;
  postedAt: Date;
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
  timestamp: Date;
  read: boolean;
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

export const translations = {
  en: {
    welcome: 'Sell Crops Directly to Best Dealers',
    getStarted: 'Get Started',
    uploadCrops: 'Upload your crops easily',
    dealersBid: 'Dealers compete to offer best price',
    chooseBest: 'Choose best dealer and sell directly',
    selectLanguage: 'Select Language',
    selectRole: 'Select Your Role',
    farmer: 'Farmer',
    dealer: 'Dealer',
    login: 'Login',
    signup: 'Sign Up',
    mobileNumber: 'Mobile Number',
    password: 'Password',
    name: 'Name',
    address: 'Address',
    addCrop: 'Add Crop',
    activeBids: 'Active Bids',
    recentSales: 'Recent Sales',
    dashboard: 'Dashboard',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
  },
  ta: {
    welcome: 'சிறந்த வியாபாரிகளுக்கு நேரடியாக பயிர்களை விற்கவும்',
    getStarted: 'தொடங்கவும்',
    uploadCrops: 'உங்கள் பயிர்களை எளிதாக பதிவேற்றவும்',
    dealersBid: 'வியாபாரிகள் சிறந்த விலையை வழங்க போட்டியிடுகின்றனர்',
    chooseBest: 'சிறந்த வியாபாரியை தேர்வு செய்து நேரடியாக விற்கவும்',
    selectLanguage: 'மொழியை தேர்வு செய்யவும்',
    selectRole: 'உங்கள் பாத்திரத்தை தேர்வு செய்யவும்',
    farmer: 'விவசாயி',
    dealer: 'வியாபாரி',
    login: 'உள்நுழைய',
    signup: 'பதிவு செய்ய',
    mobileNumber: 'மொபைல் எண்',
    password: 'கடவுச்சொல்',
    name: 'பெயர்',
    address: 'முகவரி',
    addCrop: 'பயிர் சேர்க்க',
    activeBids: 'செயலில் உள்ள ஏலங்கள்',
    recentSales: 'சமீபத்திய விற்பனை',
    dashboard: 'முகப்பு',
    profile: 'சுயவிவரம்',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
  },
  hi: {
    welcome: 'सर्वोत्तम डीलरों को सीधे फसल बेचें',
    getStarted: 'शुरू करें',
    uploadCrops: 'अपनी फसलों को आसानी से अपलोड करें',
    dealersBid: 'डीलर सर्वोत्तम मूल्य देने के लिए प्रतिस्पर्धा करते हैं',
    chooseBest: 'सर्वोत्तम डीलर चुनें और सीधे बेचें',
    selectLanguage: 'भाषा चुनें',
    selectRole: 'अपनी भूमिका चुनें',
    farmer: 'किसान',
    dealer: 'डीलर',
    login: 'लॉगिन',
    signup: 'साइन अप',
    mobileNumber: 'मोबाइल नंबर',
    password: 'पासवर्ड',
    name: 'नाम',
    address: 'पता',
    addCrop: 'फसल जोड़ें',
    activeBids: 'सक्रिय बोलियाँ',
    recentSales: 'हाल की बिक्री',
    dashboard: 'डैशबोर्ड',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    logout: 'लॉगआउट',
  },
} as const;
