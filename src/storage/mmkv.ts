import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({
  id: 'chat-app-storage',
});

export const cacheKeys = {
  messages: (roomId: string) => `messages_${roomId}`,
  user: (userId: string) => `user_${userId}`,
  rooms: 'rooms',
  lastSync: (roomId: string) => `lastSync_${roomId}`,
};
