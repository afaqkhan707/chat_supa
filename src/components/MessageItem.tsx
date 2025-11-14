import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Message } from '../api/messages';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useColorScheme } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { UserAvatar } from './UserAvatar';
import { useAuthStore } from '../store/useAuthStore';

interface MessageItemProps {
  message: Message;
  userDisplayName?: string;
  userAvatarUrl?: string;
  onDelete?: (messageId: string) => void;
}

export function MessageItem({ message, userDisplayName, userAvatarUrl, onDelete }: MessageItemProps) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const { user } = useAuthStore();
  const isOwn = message.user_id === user?.id;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <View
      style={[
        styles.container,
        isOwn ? styles.ownContainer : styles.otherContainer,
      ]}
    >
      {!isOwn && (
        <UserAvatar displayName={userDisplayName} avatarUrl={userAvatarUrl} size={32} />
      )}
      <View
        style={[
          styles.messageBubble,
          isOwn
            ? { backgroundColor: theme.messageSent }
            : { backgroundColor: theme.messageReceived },
        ]}
      >
        {!isOwn && userDisplayName && (
          <Text style={[styles.senderName, { color: theme.text }]}>
            {userDisplayName}
          </Text>
        )}
        <Text
          style={[
            styles.messageText,
            isOwn ? { color: '#FFFFFF' } : { color: theme.text },
          ]}
        >
          {message.content}
        </Text>
        <View style={styles.footer}>
          <Text
            style={[
              styles.time,
              isOwn ? { color: '#FFFFFF' } : { color: theme.textSecondary },
            ]}
          >
            {formatTime(message.created_at)}
          </Text>
          {isOwn && (
            <Text
              style={[
                styles.status,
                { color: '#FFFFFF' },
              ]}
            >
              {message.status === 'read' ? '✓✓' : message.status === 'delivered' ? '✓✓' : '✓'}
            </Text>
          )}
        </View>
      </View>
      {isOwn && onDelete && (
        <Pressable
          onPress={() => onDelete(message.id)}
          style={styles.deleteButton}
        >
          <Trash2 size={16} color={theme.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 16,
    alignItems: 'flex-end',
    gap: 8,
  },
  ownContainer: {
    justifyContent: 'flex-end',
  },
  otherContainer: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    gap: 4,
  },
  senderName: {
    fontSize: 12,
    fontFamily: fontFamily.semiBold,
    marginBottom: 2,
  },
  messageText: {
    fontSize: 15,
    fontFamily: fontFamily.regular,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  time: {
    fontSize: 11,
    fontFamily: fontFamily.regular,
  },
  status: {
    fontSize: 11,
    fontFamily: fontFamily.regular,
  },
  deleteButton: {
    padding: 4,
  },
});

