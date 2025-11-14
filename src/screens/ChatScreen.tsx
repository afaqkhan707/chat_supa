import { View, StyleSheet, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMessages } from '../hooks/useMessages';
import { useAuthStore } from '../store/useAuthStore';
import { MessageItem } from '../components/MessageItem';
import { MessageInput } from '../components/MessageInput';
import { Loader } from '../components/Loader';
import { sendMessage, deleteMessage } from '../api/messages';
import { colors } from '../theme/colors';
import { useColorScheme } from 'react-native';
import { useEffect, useRef } from 'react';
import { getUserProfile } from '../api/users';
import { useState } from 'react';
import { UserProfile } from '../api/users';
import * as Haptics from 'expo-haptics';

export default function ChatScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const roomId = params.id;
  const { messages, loading, setMessages } = useMessages(roomId, user?.id || '');
  const flatListRef = useRef<FlatList>(null);
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    // Load user profiles for all unique user IDs in messages
    const loadUserProfiles = async () => {
      const uniqueUserIds = [...new Set(messages.map((m) => m.user_id))];
      const profiles: Record<string, UserProfile> = {};

      await Promise.all(
        uniqueUserIds.map(async (userId) => {
          if (!profiles[userId]) {
            const profile = await getUserProfile(userId);
            if (profile) {
              profiles[userId] = profile;
            }
          }
        })
      );

      setUserProfiles(profiles);
    };

    if (messages.length > 0) {
      loadUserProfiles();
    }
  }, [messages]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSend = async (content: string) => {
    if (!user?.id || !roomId) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newMessage = await sendMessage(roomId, user.id, content);
      setMessages((prev) => [...prev, newMessage]);
    } catch (error: any) {
      console.error('Failed to send message:', error);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!user?.id) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await deleteMessage(messageId, user.id);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } catch (error: any) {
      console.error('Failed to delete message:', error);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const profile = userProfiles[item.user_id];
          return (
            <MessageItem
              message={item}
              userDisplayName={profile?.display_name}
              userAvatarUrl={profile?.avatar_url}
              onDelete={item.user_id === user?.id ? handleDelete : undefined}
            />
          );
        }}
        contentContainerStyle={styles.messagesList}
        inverted={false}
      />
      <MessageInput onSend={handleSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: 8,
  },
});

