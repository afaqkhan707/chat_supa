import { supabase } from './supabaseClient';
import { cacheKeys, storage } from '../storage/mmkv';

export interface UserProfile {
  id: string;
  email?: string;
  display_name?: string;
  username?: string;
  avatar_url?: string;
  created_at?: string;
}

export async function createUserProfile(userId: string, data: {
  display_name?: string;
  username?: string;
  avatar_url?: string;
}) {
  const { data: profile, error } = await supabase
    .from('users')
    .insert([{
      id: userId,
      ...data,
    }])
    .select()
    .single();

  if (error) throw error;
  if (profile) {
    storage.set(cacheKeys.user(userId), JSON.stringify(profile));
  }
  return profile;
}

export async function updateUserProfile(userId: string, data: Partial<UserProfile>) {
  const { data: profile, error } = await supabase
    .from('users')
    .update(data)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  if (profile) {
    storage.set(cacheKeys.user(userId), JSON.stringify(profile));
  }
  return profile;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const cached = storage.getString(cacheKeys.user(userId));
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      // Invalid cache, fetch fresh
    }
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  if (data) {
    storage.set(cacheKeys.user(userId), JSON.stringify(data));
  }
  return data;
}

export async function deleteUserAccount(userId: string) {
  // Delete all messages
  await supabase.from('messages').delete().eq('user_id', userId);

  // Delete all rooms where user is a participant
  await supabase.from('rooms').delete().eq('created_by', userId);

  // Delete user profile
  await supabase.from('users').delete().eq('id', userId);

  // Clear all cached data
  storage.clearAll();

  // Sign out (auth user deletion requires admin API or manual deletion in Supabase dashboard)
  await supabase.auth.signOut();
}

