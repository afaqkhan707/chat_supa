import { Stack } from 'expo-router';
import { useLoadFonts } from '../src/theme/fonts';
import { useUser } from '../src/hooks/useUser';

export default function RootLayout() {
  const { loaded } = useLoadFonts();
  useUser(); // Initialize auth state

  if (!loaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="chat/[id]" />
    </Stack>
  );
}
