// Mock data for the application

export const mockCrops = [
  {
    id: '1',
    name: 'Wheat',
    category: 'Grain',
    quantity: 500,
    unit: 'kg',
    images: [],
    qualityGrade: 'A',
    qualityScore: 92,
    estimatedPrice: 25000,
    minPrice: 23000,
    farmerId: '1',
    farmerName: 'Rajesh Kumar',
    location: 'Madurai, Tamil Nadu',
    status: 'live' as const,
    postedAt: new Date('2026-06-08'),
    bids: [
      {
        id: 'b1',
        dealerId: 'd1',
        dealerName: 'Sri Lakshmi Traders',
        dealerRating: 4.5,
        amount: 24500,
        pickupDate: '2026-06-12',
        timestamp: new Date('2026-06-09T10:30:00'),
        trustScore: 85
      },
      {
        id: 'b2',
        dealerId: 'd2',
        dealerName: 'Green Valley Trading',
        dealerRating: 4.8,
        amount: 25200,
        pickupDate: '2026-06-13',
        timestamp: new Date('2026-06-09T14:20:00'),
        trustScore: 92
      }
    ]
  },
  {
    id: '2',
    name: 'Rice',
    category: 'Grain',
    quantity: 1000,
    unit: 'kg',
    images: [],
    qualityGrade: 'A+',
    qualityScore: 95,
    estimatedPrice: 35000,
    minPrice: 32000,
    farmerId: '2',
    farmerName: 'Lakshmi Devi',
    location: 'Coimbatore, Tamil Nadu',
    status: 'live' as const,
    postedAt: new Date('2026-06-09'),
    bids: [
      {
        id: 'b3',
        dealerId: 'd3',
        dealerName: 'Tamil Nadu Rice Mills',
        dealerRating: 4.7,
        amount: 34000,
        pickupDate: '2026-06-14',
        timestamp: new Date('2026-06-10T09:15:00'),
        trustScore: 88
      }
    ]
  },
  {
    id: '3',
    name: 'Tomatoes',
    category: 'Vegetable',
    quantity: 200,
    unit: 'kg',
    images: [],
    qualityGrade: 'B+',
    qualityScore: 78,
    estimatedPrice: 8000,
    minPrice: 7000,
    farmerId: '3',
    farmerName: 'Murugan',
    location: 'Salem, Tamil Nadu',
    status: 'live' as const,
    postedAt: new Date('2026-06-10'),
    bids: []
  }
];

export const mockDealers = [
  {
    id: 'd1',
    name: 'Sri Lakshmi Traders',
    rating: 4.5,
    totalPurchases: 127,
    location: 'Madurai, Tamil Nadu',
    trustScore: 85,
    verified: true
  },
  {
    id: 'd2',
    name: 'Green Valley Trading',
    rating: 4.8,
    totalPurchases: 203,
    location: 'Chennai, Tamil Nadu',
    trustScore: 92,
    verified: true
  },
  {
    id: 'd3',
    name: 'Tamil Nadu Rice Mills',
    rating: 4.7,
    totalPurchases: 156,
    location: 'Coimbatore, Tamil Nadu',
    trustScore: 88,
    verified: true
  }
];

export const cropCategories = [
  'Grain',
  'Vegetable',
  'Fruit',
  'Pulses',
  'Spices',
  'Oil Seeds',
  'Cotton',
  'Sugarcane'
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
    admin: 'Admin',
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
    logout: 'Logout'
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
    admin: 'நிர்வாகி',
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
    logout: 'வெளியேறு'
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
    admin: 'व्यवस्थापक',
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
    logout: 'लॉगआउट'
  }
};
