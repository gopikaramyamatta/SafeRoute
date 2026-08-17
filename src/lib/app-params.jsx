// On the base44 platform these values are injected automatically at build/deploy
// time. For local development we fall back to harmless placeholders so the app
// can run standalone (the mock client in src/api/base44Client.js doesn't
// actually need real credentials).
export const appParams = {
  appId: import.meta.env.VITE_BASE44_APP_ID || 'local-dev',
  token: import.meta.env.VITE_BASE44_TOKEN || '',
  functionsVersion: import.meta.env.VITE_BASE44_FUNCTIONS_VERSION || 'latest',
  appBaseUrl: import.meta.env.VITE_BASE44_APP_BASE_URL || '',
};
