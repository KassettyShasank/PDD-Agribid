import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LanguageSelectionScreen from '../screens/LanguageSelectionScreen';
import RoleSelectionScreen from '../screens/RoleSelectionScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';
import FarmerProfileSetupScreen from '../screens/FarmerProfileSetupScreen';
import VerificationUploadScreen from '../screens/VerificationUploadScreen';
import FarmerDashboard from '../screens/FarmerDashboard';
import AddCropScreen from '../screens/AddCropScreen';
import CropImageUploadScreen from '../screens/CropImageUploadScreen';
import AICropAnalysisScreen from '../screens/AICropAnalysisScreen';
import CropDetailsPreviewScreen from '../screens/CropDetailsPreviewScreen';
import PublishCropScreen from '../screens/PublishCropScreen';
import LiveBiddingScreen from '../screens/LiveBiddingScreen';
import DealerDashboard from '../screens/DealerDashboard';
import CropMarketplaceDetailScreen from '../screens/CropMarketplaceDetailScreen';
import PlaceBidScreen from '../screens/PlaceBidScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ChatScreen from '../screens/ChatScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SuccessSaleScreen from '../screens/SuccessSaleScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import BidDetailsScreen from '../screens/BidDetailsScreen';
import BidAcceptanceScreen from '../screens/BidAcceptanceScreen';
import AIMarketInsightsScreen from '../screens/AIMarketInsightsScreen';
import DealerRatingsScreen from '../screens/DealerRatingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen
          name="LanguageSelection"
          component={LanguageSelectionScreen}
        />
        <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen
          name="OTPVerification"
          component={OTPVerificationScreen}
        />
        <Stack.Screen
          name="FarmerProfileSetup"
          component={FarmerProfileSetupScreen}
        />
        <Stack.Screen
          name="VerificationUpload"
          component={VerificationUploadScreen}
        />
        <Stack.Screen name="FarmerDashboard" component={FarmerDashboard} />
        <Stack.Screen name="AddCrop" component={AddCropScreen} />
        <Stack.Screen
          name="CropImageUpload"
          component={CropImageUploadScreen}
        />
        <Stack.Screen name="AICropAnalysis" component={AICropAnalysisScreen} />
        <Stack.Screen
          name="CropDetailsPreview"
          component={CropDetailsPreviewScreen}
        />
        <Stack.Screen name="PublishCrop" component={PublishCropScreen} />
        <Stack.Screen name="LiveBidding" component={LiveBiddingScreen} />
        <Stack.Screen name="DealerDashboard" component={DealerDashboard} />
        <Stack.Screen
          name="CropMarketplaceDetail"
          component={CropMarketplaceDetailScreen}
        />
        <Stack.Screen name="PlaceBid" component={PlaceBidScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Analytics" component={AnalyticsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="SuccessSale" component={SuccessSaleScreen} />
        <Stack.Screen name="Feedback" component={FeedbackScreen} />
        <Stack.Screen name="BidDetails" component={BidDetailsScreen} />
        <Stack.Screen name="BidAcceptance" component={BidAcceptanceScreen} />
        <Stack.Screen
          name="AIMarketInsights"
          component={AIMarketInsightsScreen}
        />
        <Stack.Screen name="DealerRatings" component={DealerRatingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
