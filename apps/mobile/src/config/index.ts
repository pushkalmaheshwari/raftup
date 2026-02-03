// App configuration - reads from environment variables

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    console.warn(`Missing environment variable: ${key}`);
    return '';
  }
  return value;
};

export const config = {
  // App info
  appName: 'RaftUp',
  appVersion: '0.1.0',

  // Supabase
  supabase: {
    url: getEnvVar('EXPO_PUBLIC_SUPABASE_URL', 'http://192.168.1.23:54321'),
    anonKey: getEnvVar('EXPO_PUBLIC_SUPABASE_ANON_KEY', ''),
  },

  // Razorpay
  razorpay: {
    keyId: getEnvVar('EXPO_PUBLIC_RAZORPAY_KEY_ID', ''),
  },

  // Mapbox
  mapbox: {
    accessToken: getEnvVar('EXPO_PUBLIC_MAPBOX_TOKEN', ''),
  },

  // Feature flags
  features: {
    mockApi: getEnvVar('EXPO_PUBLIC_API_MOCK', 'false') === 'true',
    debug: getEnvVar('EXPO_PUBLIC_DEBUG', 'false') === 'true',
  },

  // API endpoints
  api: {
    baseUrl: getEnvVar('EXPO_PUBLIC_SUPABASE_URL', 'http://192.168.1.23:54321'),
    functions: '/functions/v1',
  },
} as const;

export type Config = typeof config;
