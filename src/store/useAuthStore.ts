import { create } from 'zustand';
import { User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email?: string;
  display_name?: string;
  username?: string;
  avatar_url?: string;
  created_at?: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isOnboarded: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsOnboarded: (onboarded: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  isOnboarded: false,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsOnboarded: (isOnboarded) => set({ isOnboarded }),
  reset: () => set({ user: null, profile: null, isLoading: false, isOnboarded: false }),
}));

