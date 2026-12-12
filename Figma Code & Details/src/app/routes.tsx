import { createBrowserRouter } from 'react-router';

// Import all screens
import SplashScreen from './screens/SplashScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import LanguageSelectionScreen from './screens/LanguageSelectionScreen';
import RoleSelectionScreen from './screens/RoleSelectionScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import OTPVerificationScreen from './screens/OTPVerificationScreen';
import FarmerProfileSetupScreen from './screens/FarmerProfileSetupScreen';
import VerificationUploadScreen from './screens/VerificationUploadScreen';
import FarmerDashboard from './screens/FarmerDashboard';
import AddCropScreen from './screens/AddCropScreen';
import CropImageUploadScreen from './screens/CropImageUploadScreen';
import AICropAnalysisScreen from './screens/AICropAnalysisScreen';
import CropDetailsPreviewScreen from './screens/CropDetailsPreviewScreen';
import PublishCropScreen from './screens/PublishCropScreen';
import LiveBiddingScreen from './screens/LiveBiddingScreen';
import DealerDashboard from './screens/DealerDashboard';
import CropMarketplaceDetailScreen from './screens/CropMarketplaceDetailScreen';
import PlaceBidScreen from './screens/PlaceBidScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import ChatScreen from './screens/ChatScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import SettingsScreen from './screens/SettingsScreen';
import ProfileScreen from './screens/ProfileScreen';
import AdminDashboard from './screens/AdminDashboard';
import SuccessSaleScreen from './screens/SuccessSaleScreen';
import FeedbackScreen from './screens/FeedbackScreen';
import BidDetailsScreen from './screens/BidDetailsScreen';
import BidAcceptanceScreen from './screens/BidAcceptanceScreen';
import AIMarketInsightsScreen from './screens/AIMarketInsightsScreen';
import DealerRatingsScreen from './screens/DealerRatingsScreen';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SplashScreen />,
  },
  {
    path: '/welcome',
    element: <WelcomeScreen />,
  },
  {
    path: '/onboarding',
    element: <OnboardingScreen />,
  },
  {
    path: '/language',
    element: <LanguageSelectionScreen />,
  },
  {
    path: '/role-selection',
    element: <RoleSelectionScreen />,
  },
  {
    path: '/login',
    element: <LoginScreen />,
  },
  {
    path: '/signup',
    element: <SignupScreen />,
  },
  {
    path: '/otp-verification',
    element: <OTPVerificationScreen />,
  },
  {
    path: '/farmer-profile-setup',
    element: <FarmerProfileSetupScreen />,
  },
  {
    path: '/verification-upload',
    element: <VerificationUploadScreen />,
  },
  {
    path: '/farmer-dashboard',
    element: <FarmerDashboard />,
  },
  {
    path: '/add-crop',
    element: <AddCropScreen />,
  },
  {
    path: '/crop-image-upload',
    element: <CropImageUploadScreen />,
  },
  {
    path: '/ai-crop-analysis',
    element: <AICropAnalysisScreen />,
  },
  {
    path: '/crop-details-preview',
    element: <CropDetailsPreviewScreen />,
  },
  {
    path: '/publish-crop',
    element: <PublishCropScreen />,
  },
  {
    path: '/live-bidding/:id',
    element: <LiveBiddingScreen />,
  },
  {
    path: '/dealer-dashboard',
    element: <DealerDashboard />,
  },
  {
    path: '/crop-marketplace/:id',
    element: <CropMarketplaceDetailScreen />,
  },
  {
    path: '/place-bid/:id',
    element: <PlaceBidScreen />,
  },
  {
    path: '/notifications',
    element: <NotificationsScreen />,
  },
  {
    path: '/chat',
    element: <ChatScreen />,
  },
  {
    path: '/analytics',
    element: <AnalyticsScreen />,
  },
  {
    path: '/settings',
    element: <SettingsScreen />,
  },
  {
    path: '/profile',
    element: <ProfileScreen />,
  },
  {
    path: '/admin-dashboard',
    element: <AdminDashboard />,
  },
  {
    path: '/success-sale',
    element: <SuccessSaleScreen />,
  },
  {
    path: '/feedback',
    element: <FeedbackScreen />,
  },
  {
    path: '/bid-success',
    element: <SuccessSaleScreen />,
  },
  {
    path: '/bid-details/:cropId/:bidId',
    element: <BidDetailsScreen />,
  },
  {
    path: '/bid-acceptance/:cropId/:bidId',
    element: <BidAcceptanceScreen />,
  },
  {
    path: '/ai-market-insights',
    element: <AIMarketInsightsScreen />,
  },
  {
    path: '/dealer-ratings/:id',
    element: <DealerRatingsScreen />,
  },
  {
    path: '/dealer-performance',
    element: <AnalyticsScreen />,
  },
  {
    path: '/privacy',
    element: <SettingsScreen />,
  },
  {
    path: '/help',
    element: <SettingsScreen />,
  },
  {
    path: '/manage-users',
    element: <AdminDashboard />,
  },
  {
    path: '/reports',
    element: <AdminDashboard />,
  },
  {
    path: '/fraud-monitoring',
    element: <AdminDashboard />,
  },
  {
    path: '/edit-profile',
    element: <ProfileScreen />,
  },
]);