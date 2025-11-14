import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { createUserProfile } from '../api/users';
import { Button } from '../components/Button';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useColorScheme } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import * as Haptics from 'expo-haptics';

export default function OnboardingScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const router = useRouter();
  const params = useLocalSearchParams<{ userId?: string; email?: string; username?: string }>();
  const { user } = useAuthStore();
  const userId = params.userId || user?.id;
  const { setProfile, setIsOnboarded } = useAuthStore();
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    if (!displayName.trim()) {
      Alert.alert('Error', 'Please enter your display name');
      return;
    }

    if (!userId) {
      Alert.alert('Error', 'User not found');
      return;
    }

    try {
      setLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const profile = await createUserProfile(userId, {
        display_name: displayName.trim(),
        username: params.username,
      });

      setProfile(profile);
      setIsOnboarded(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)/chats');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create profile');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>Complete Your Profile</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Let's personalize your experience
          </Text>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Display Name</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.surface,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Enter your name"
                placeholderTextColor={theme.textSecondary}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
                autoComplete="name"
              />
            </View>

            {params.username && (
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Username</Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.inputDisabled,
                    {
                      backgroundColor: theme.surface,
                      color: theme.textSecondary,
                      borderColor: theme.border,
                    },
                  ]}
                  value={params.username}
                  editable={false}
                />
                <Text style={[styles.hint, { color: theme.textSecondary }]}>
                  Your unique username (auto-generated)
                </Text>
              </View>
            )}

            <Button title="Complete Setup" onPress={handleComplete} loading={loading} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: 32,
    fontFamily: fontFamily.bold,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: fontFamily.regular,
    marginBottom: 32,
    textAlign: 'center',
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: fontFamily.semiBold,
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: fontFamily.regular,
    borderWidth: 1,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  hint: {
    fontSize: 12,
    fontFamily: fontFamily.regular,
  },
});

