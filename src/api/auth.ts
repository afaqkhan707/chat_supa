import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabaseClient';
import { storage } from '../storage/mmkv';

WebBrowser.maybeCompleteAuthSession();

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({  
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.EXPO_PUBLIC_REDIRECT_URL || 'exposupabase://'}`,
    },
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  storage.clearAll();
}

export async function generateUniqueUsername(email: string): Promise<string> {
  const baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  let username = baseUsername;
  let counter = 1;

  while (true) {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single();

    if (error && error.code === 'PGRST116') {
      return username;
    }

    if (!data) {
      return username;
    }

    username = `${baseUsername}${counter}`;
    counter++;
  }
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

