export function formatDate(dateStr, options) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', options || { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Simple page-name -> route path helper, mirroring base44's generated
// `createPageUrl` convention referenced across the original pages.
export function createPageUrl(pageName) {
  const map = {
    Dashboard: '/dashboard',
    SmartNavigation: '/navigation',
    TrafficIntelligence: '/traffic',
    EmergencyCenter: '/emergency',
    ServiceMap: '/services-map',
    AIAssistant: '/assistant',
    AnalyticsDashboard: '/analytics',
    SettingsPage: '/settings',
    Landing: '/',
    Login: '/login',
    Register: '/register',
    ForgetPassword: '/forgot-password',
    ResetPassword: '/reset-password',
  };
  return map[pageName] || '/';
}
