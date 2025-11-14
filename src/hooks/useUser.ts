import { useEffect } from 'react';
import { generateUniqueUsername } from '../api/auth';
import { supabase } from '../api/supabaseClient';
import { createUserProfile, getUserProfile } from '../api/users';
import { useAuthStore } from '../store/useAuthStore';

export function useUser() {
  const { user, profile, setUser, setProfile, setIsLoading, setIsOnboarded } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);

      // Get current session
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      if (session?.user) {
        // Check if user has profile
        let userProfile = await getUserProfile(session.user.id);
        
        // If no profile exists and user just signed in with OAuth, create one
        if (!userProfile && session.user.email) {
          try {
            const username = await generateUniqueUsername(session.user.email);
            userProfile = await createUserProfile(session.user.id, {
              display_name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
              username,
            });
          } catch (error) {
            console.error('Failed to create profile:', error);
          }
        }
        
        setProfile(userProfile);
        setIsOnboarded(!!userProfile);
      } else {
        setProfile(null);
        setIsOnboarded(false);
      }

      setIsLoading(false);
    };

    initAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);

      if (session?.user) {
        let userProfile = await getUserProfile(session.user.id);
        
        // Handle OAuth sign-in - create profile if doesn't exist
        if (!userProfile && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
          if (session.user.email) {
            try {
              const username = await generateUniqueUsername(session.user.email);
              userProfile = await createUserProfile(session.user.id, {
                display_name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
                username,
              });
            } catch (error) {
              console.error('Failed to create profile:', error);
            }
          }
        }
        
        setProfile(userProfile);
        setIsOnboarded(!!userProfile);
      } else {
        setProfile(null);
        setIsOnboarded(false);
      }

      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, setProfile, setIsLoading, setIsOnboarded]);

  return { user, profile, isLoading: useAuthStore((state) => state.isLoading) };
}

