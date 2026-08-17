import { Outlet } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden perspective-container">
      {/* Ambient dark glow, matching the rest of the app (the plain bg-background
          div in the old version was opaque and hid this) */}
      <div className="absolute inset-0 -z-10 bg-background auth-glow" />
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center badge-3d">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-2xl gradient-text">SafeRoute AI</span>
        </div>
        <div className="glass card-3d rounded-2xl p-6 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
