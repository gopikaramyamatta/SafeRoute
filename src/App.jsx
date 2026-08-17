import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/lib/AuthContext';
import { ThemeProvider } from '@/hooks/useTheme';
import ScrollToTop from '@/components/ScrollToTop';
import AppLayout from '@/components/AppLayout';
import AuthLayout from '@/components/AuthLayout';
import ProtectedRouter from '@/components/ProtectedRouter';
import PageNotFound from '@/lib/PageNotFound';

import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgetPassword from '@/pages/ForgetPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import SmartNavigation from '@/pages/SmartNavigation';
import TrafficIntelligence from '@/pages/TrafficIntelligence';
import EmergencyCenter from '@/pages/EmergencyCenter';
import ServiceMap from '@/pages/ServiceMap';
import AIAssistant from '@/pages/AIAssistant';
import AnalyticsDashboard from '@/pages/AnalyticsDashboard';
import SettingsPage from '@/pages/SettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgetPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          <Route
            element={
              <ProtectedRouter>
                <AppLayout />
              </ProtectedRouter>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/navigation" element={<SmartNavigation />} />
            <Route path="/traffic" element={<TrafficIntelligence />} />
            <Route path="/emergency" element={<EmergencyCenter />} />
            <Route path="/services-map" element={<ServiceMap />} />
            <Route path="/assistant" element={<AIAssistant />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<PageNotFound />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
