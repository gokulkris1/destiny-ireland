import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { checkGeoAccess } from './utils/geoCheck';
import { Logo } from './components/ui/Logo';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

// Auth
import { RequireAuth } from './components/layout/RequireAuth';
import { AppLayout } from './components/layout/AppLayout';

// Pages — lazy loaded for code splitting
const LandingPage       = React.lazy(() => import('./screens/LandingPage'));
const PricingPage       = React.lazy(() => import('./screens/PricingPage'));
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
const JourneyPage        = React.lazy(() => import('./screens/app/JourneyPage'));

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
      <Logo size="md" variant="icon" />
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  </div>
);

async function bootstrap() {
  let allowed = true;
  try { allowed = await checkGeoAccess(); } catch { /* allow on network error */ }
  const root = document.getElementById('root');
  if (!root) return;

  if (!allowed) {
    root.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem;font-family:'Nunito',sans-serif;">
        <div style="font-size:3rem;margin-bottom:1rem;">IN IE</div>
        <h1 style="font-family:'Raleway',sans-serif;color:#009E60;font-size:1.5rem;margin-bottom:0.5rem;">Destiny Ireland</h1>
        <p style="color:#546E7A;max-width:320px;line-height:1.6;">This app is currently available for students in India and Ireland only.</p>
        <p style="color:#546E7A;margin-top:1rem;font-size:0.9rem;">Questions? WhatsApp: <a href="https://wa.me/353874062694" style="color:#009E60;">+353 87 406 2694</a></p>
      </div>
    `;
    return;
  }

  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<LoadingFallback />}>
            <ErrorBoundary>
            <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/pricing" element={<PricingPage />} />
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
              <Route path="journey" element={<JourneyPage />} />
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
            </ErrorBoundary>
          </Suspense>
        </BrowserRouter>

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: { borderRadius: '12px', fontFamily: 'Nunito, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#009E60', secondary: '#fff' } },
            error: { iconTheme: { primary: '#C62828', secondary: '#fff' } },
          }}
        />
      </QueryClientProvider>
      </ErrorBoundary>
    </React.StrictMode>
  );
}

void bootstrap();
