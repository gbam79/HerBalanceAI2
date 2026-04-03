import { createClient } from '@supabase/supabase-js';

// For React Native/Expo: 
// 1. Install: npx expo install @supabase/supabase-js react-native-url-polyfill
// 2. Import polyfill: import 'react-native-url-polyfill/auto'
// 3. Use process.env or Expo.Constants for keys

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL or Anon Key is missing. Check your .env file.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
