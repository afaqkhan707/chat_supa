import { useEffect, useState } from 'react';
import { Message, getMessages, subscribeToMessages, markMessagesAsRead } from '../api/messages';
import { storage } from '../storage/mmkv';
import { cacheKeys } from '../storage/mmkv';

export function useMessages(roomId: string, userId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!roomId) {
      setLoading(false);
      return;
    }

    const loadMessages = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try cache first
        const cached = storage.getString(cacheKeys.messages(roomId));
        if (cached) {
          try {
            const cachedMessages = JSON.parse(cached);
            setMessages(cachedMessages);
            setLoading(false);
          } catch (e) {
            // Invalid cache
          }
        }

        // Fetch fresh messages
        const freshMessages = await getMessages(roomId);
        setMessages(freshMessages);

        // Mark messages as read
        await markMessagesAsRead(roomId, userId);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();

    // Subscribe to new messages
    const unsubscribe = subscribeToMessages(roomId, (newMessage) => {
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.some((m) => m.id === newMessage.id)) {
          return prev;
        }
        return [...prev, newMessage];
      });

      // Mark as read if it's not from current user
      if (newMessage.user_id !== userId) {
        markMessagesAsRead(roomId, userId).catch(console.error);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [roomId, userId]);

  return { messages, loading, error, setMessages };
}

