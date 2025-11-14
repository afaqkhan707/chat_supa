import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useColorScheme } from 'react-native';
import { UserAvatar } from './UserAvatar';
import { Room } from '../api/rooms';

interface ChatRoomCardProps {
  room: Room;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  onPress: () => void;
}

export function ChatRoomCard({
  room,
  lastMessage,
  lastMessageTime,
  unreadCount,
  onPress,
}: ChatRoomCardProps) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    if (days < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.surface, borderBottomColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <UserAvatar displayName={room.name} size={50} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.roomName, { color: theme.text }]} numberOfLines={1}>
            {room.name || 'Untitled Room'}
          </Text>
          {lastMessageTime && (
            <Text style={[styles.time, { color: theme.textSecondary }]}>
              {formatTime(lastMessageTime)}
            </Text>
          )}
        </View>
        {lastMessage && (
          <View style={styles.footer}>
            <Text
              style={[styles.lastMessage, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {lastMessage}
            </Text>
            {unreadCount && unreadCount > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.primary }]}>
                <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomName: {
    fontSize: 16,
    fontFamily: fontFamily.semiBold,
    flex: 1,
  },
  time: {
    fontSize: 12,
    fontFamily: fontFamily.regular,
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
    flex: 1,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: fontFamily.semiBold,
  },
});

