import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Auth
import { RequireAuth } from './components/layout/RequireAuth';
import { AppLayout } from './components/layout/AppLayout';

// Pages — lazy loaded for code splitting
const LandingPage       = React.lazy(() => import('./screens/LandingPage'));
const OnboardingPage    = React.lazy(() => import('./screens/OnboardingPage'));
const LoginPage         = React.lazy(() => import('./screens/auth/LoginPage'));
const RegisterPage      = React.lazy(() => import('./screens/auth/RegisterPage'));
const AuthCallbackPage  = React.lazy(() => import('./screens/auth/AuthCallbackPage'));

// App screens
const HomePage           = React.lazy(() => import('./screens/app/HomePage'));
const ProfilePage        = React.lazy(() => import('./screens/app/ProfilePage'));
const DocumentUploadPage = React.lazy(() => import('./screens/app/DocumentUploadPage'));
const ExplorePage        = React.lazy(() => import('./screens/app/ExplorePage'));
const DomainPage         = React.lazy(() => import('./screens/app/DomainPage'));
const CourseListPage     = React.lazy(() => import('./screens/app/CourseListPage'));
const UniversityPage     = React.lazy(() => import('./screens/app/UniversityPage'));
const CourseDetailPage   = React.lazy(() => import('./screens/app/CourseDetailPage'));
const ShortlistPage      = React.lazy(() => import('./screens/app/ShortlistPage'));
const VisaGuidePage      = React.lazy(() => import('./screens/app/VisaGuidePage'));
const IrelandGuidePage   = React.lazy(() => import('./screens/app/IrelandGuidePage'));
const CityGuidePage      = React.lazy(() => import('./screens/app/CityGuidePage'));
const CommunityPage      = React.lazy(() => import('./screens/app/CommunityPage'));
const AlumniPage         = React.lazy(() => import('./screens/app/AlumniPage'));
const ForumPage          = React.lazy(() => import('./screens/app/ForumPage'));
const ConsultPage        = React.lazy(() => import('./screens/app/ConsultPage'));
const NotificationsPage  = React.lazy(() => import('./screens/app/NotificationsPage'));
const SettingsPage       = React.lazy(() => import('./screens/app/SettingsPage'));

import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,       // 5 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen bg-bg">
    <div className="flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center">
        <span className="text-white font-bold text-lg">DI</span>
      </div>
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* Protected App */}
            <Route path="/app" element={<RequireAuth><AppLayout /></RequireAuth>}>
              <Route index element={<Navigate to="/app/home" replace />} />
              <Route path="home" element={<HomePage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="profile/upload" element={<DocumentUploadPage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="explore/domain/:domainId" element={<DomainPage />} />
              <Route path="explore/domain/:domainId/:subfield" element={<CourseListPage />} />
              <Route path="university/:id" element={<UniversityPage />} />
              <Route path="course/:id" element={<CourseDetailPage />} />
              <Route path="shortlist" element={<ShortlistPage />} />
              <Route path="visa" element={<VisaGuidePage />} />
              <Route path="ireland" element={<IrelandGuidePage />} />
              <Route path="ireland/:city" element={<CityGuidePage />} />
              <Route path="community" element={<CommunityPage />} />
              <Route path="community/alumni" element={<AlumniPage />} />
              <Route path="community/forum" element={<ForumPage />} />
              <Route path="consult" element={<ConsultPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '12px', fontFamily: 'Nunito, sans-serif', fontSize: '14px' },
          success: { iconTheme: { primary: '#1B5E20', secondary: '#fff' } },
          error: { iconTheme: { primary: '#C62828', secondary: '#fff' } },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
