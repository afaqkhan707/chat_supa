import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../src/store/useAuthStore';
import { Loader } from '../src/components/Loader';

export default function Index() {
  const router = useRouter();
  const segments = useSegments();
  const { user, profile, isLoading, isOnboarded } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!user) {
      // Not signed in
      if (!inAuthGroup) {
        router.replace('/login');
      }
    } else if (user && !isOnboarded) {
      // Signed in but not onboarded
      router.replace('/onboarding');
    } else if (user && isOnboarded) {
      // Signed in and onboarded
      if (inAuthGroup || segments.length === 0) {
        router.replace('/(tabs)/chats');
      }
    }
  }, [user, profile, isLoading, isOnboarded, segments]);

  return <Loader />;
}
