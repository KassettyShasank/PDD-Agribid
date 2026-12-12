import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import {
  FarmerProfileSetupPage,
  LanguageSelectionPage,
  LoginPage,
  OTPVerificationPage,
  OnboardingPage,
  RoleSelectionPage,
  SignupPage,
  SplashPage,
  VerificationUploadPage,
  WelcomePage,
} from './pages/AuthFlowPages';
import {
  AddCropPage,
  AICropAnalysisPage,
  BidAcceptancePage,
  BidDetailsPage,
  CropDetailsPreviewPage,
  CropImageUploadPage,
  FarmerDashboardPage,
  FeedbackPage,
  LiveBiddingPage,
  PublishCropPage,
  SuccessSalePage,
} from './pages/FarmerPages';
import {
  CropMarketplaceDetailPage,
  DealerDashboardPage,
  PlaceBidPage,
} from './pages/DealerAndAdminPages';
import {
  AIMarketInsightsPage,
  AnalyticsPage,
  ChatPage,
  DealerRatingsPage,
  NotificationsPage,
  ProfilePage,
  SettingsPage,
} from './pages/SharedPages';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useApp();
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Loading AgriBid...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/role-selection" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/language" element={<LanguageSelectionPage />} />
          <Route path="/role-selection" element={<RoleSelectionPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/otp-verification" element={<OTPVerificationPage />} />

          <Route
            path="/farmer-profile-setup"
            element={
              <RequireAuth>
                <FarmerProfileSetupPage />
              </RequireAuth>
            }
          />
          <Route
            path="/verification-upload"
            element={
              <RequireAuth>
                <VerificationUploadPage />
              </RequireAuth>
            }
          />
          <Route
            path="/farmer-dashboard"
            element={
              <RequireAuth>
                <FarmerDashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/add-crop"
            element={
              <RequireAuth>
                <AddCropPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crop-image-upload"
            element={
              <RequireAuth>
                <CropImageUploadPage />
              </RequireAuth>
            }
          />
          <Route
            path="/ai-crop-analysis"
            element={
              <RequireAuth>
                <AICropAnalysisPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crop-details-preview"
            element={
              <RequireAuth>
                <CropDetailsPreviewPage />
              </RequireAuth>
            }
          />
          <Route
            path="/publish-crop"
            element={
              <RequireAuth>
                <PublishCropPage />
              </RequireAuth>
            }
          />
          <Route
            path="/live-bidding/:id"
            element={
              <RequireAuth>
                <LiveBiddingPage />
              </RequireAuth>
            }
          />
          <Route
            path="/bid-details/:cropId/:bidId"
            element={
              <RequireAuth>
                <BidDetailsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/bid-acceptance/:cropId/:bidId"
            element={
              <RequireAuth>
                <BidAcceptancePage />
              </RequireAuth>
            }
          />
          <Route
            path="/dealer-dashboard"
            element={
              <RequireAuth>
                <DealerDashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crop-marketplace/:id"
            element={
              <RequireAuth>
                <CropMarketplaceDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/place-bid/:id"
            element={
              <RequireAuth>
                <PlaceBidPage />
              </RequireAuth>
            }
          />
          <Route
            path="/analytics"
            element={
              <RequireAuth>
                <AnalyticsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/ai-market-insights"
            element={
              <RequireAuth>
                <AIMarketInsightsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dealer-ratings/:id"
            element={
              <RequireAuth>
                <DealerRatingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/notifications"
            element={
              <RequireAuth>
                <NotificationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/chat"
            element={
              <RequireAuth>
                <ChatPage />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/success-sale"
            element={
              <RequireAuth>
                <SuccessSalePage />
              </RequireAuth>
            }
          />
          <Route
            path="/feedback"
            element={
              <RequireAuth>
                <FeedbackPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
