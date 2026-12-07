import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function isValidSupabaseUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
  } catch {
    return false;
  }
}

export const supabaseConfigurationError = !supabaseUrl
  ? 'VITE_SUPABASE_URL is missing.'
  : !supabaseAnonKey
    ? 'VITE_SUPABASE_ANON_KEY is missing.'
    : !isValidSupabaseUrl(supabaseUrl)
      ? 'VITE_SUPABASE_URL must be a valid HTTPS URL (or a localhost URL for development).'
      : '';
export const isSupabaseConfigured = !supabaseConfigurationError;

let client;

export function getSupabaseClient() {
  if (!isSupabaseConfigured) {
    throw new Error(supabaseConfigurationError);
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }

  return client;
}
