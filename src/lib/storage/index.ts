import { LocalStorageAdapter } from './localAdapter';
import { SupabaseStorageAdapter } from './supabaseAdapter';
import type { StorageAdapter } from './types';

let cachedAdapter: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (cachedAdapter) return cachedAdapter;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    cachedAdapter = new SupabaseStorageAdapter(supabaseUrl, supabaseKey);
  } else {
    cachedAdapter = new LocalStorageAdapter();
  }
  return cachedAdapter;
}

export * from './types';
