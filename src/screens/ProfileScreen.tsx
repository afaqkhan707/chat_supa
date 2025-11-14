import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/Button';
import { UserAvatar } from '../components/UserAvatar';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useColorScheme } from 'react-native';
import { signOut, getCurrentUser } from '../api/auth';
import { deleteUserAccount } from '../api/users';
import * as Haptics from 'expo-haptics';
import { LogOut, Trash2 } from 'lucide-react-native';

export default function ProfileScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const router = useRouter();
  const { user, profile, reset } = useAuthStore();

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              await signOut();
              reset();
              router.replace('/login');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    if (!user?.id) return;

    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              await deleteUserAccount(user.id);
              reset();
              router.replace('/login');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete account');
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.profileSection}>
        <UserAvatar
          displayName={profile?.display_name}
          avatarUrl={profile?.avatar_url}
          size={80}
        />
        <Text style={[styles.displayName, { color: theme.text }]}>
          {profile?.display_name || 'User'}
        </Text>
        {profile?.username && (
          <Text style={[styles.username, { color: theme.textSecondary }]}>
            @{profile.username}
          </Text>
        )}
        {user?.email && (
          <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
        )}
      </View>

      <View style={styles.actions}>
        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="secondary"
        />

        <Button
          title="Delete Account"
          onPress={handleDeleteAccount}
          variant="danger"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  displayName: {
    fontSize: 24,
    fontFamily: fontFamily.bold,
    marginTop: 16,
  },
  username: {
    fontSize: 16,
    fontFamily: fontFamily.regular,
    marginTop: 4,
  },
  email: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
    marginTop: 8,
  },
  actions: {
    gap: 16,
  },
});

