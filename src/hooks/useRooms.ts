import { useEffect, useState } from 'react';
import { Room, getRooms } from '../api/rooms';
import { getMessages } from '../api/messages';

export interface RoomWithLastMessage extends Room {
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export function useRooms(userId: string) {
  const [rooms, setRooms] = useState<RoomWithLastMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const loadRooms = async () => {
      try {
        setLoading(true);
        setError(null);

        const roomsData = await getRooms(userId);

        // Fetch last message for each room
        const roomsWithMessages = await Promise.all(
          roomsData.map(async (room) => {
            try {
              const messages = await getMessages(room.id);
              const lastMessage = messages[messages.length - 1];
              return {
                ...room,
                lastMessage: lastMessage?.content,
                lastMessageTime: lastMessage?.created_at,
                unreadCount: messages.filter(
                  (m) => m.user_id !== userId && m.status !== 'read'
                ).length,
              };
            } catch (e) {
              return room;
            }
          })
        );

        setRooms(roomsWithMessages);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    loadRooms();

    // Refresh every 30 seconds
    const interval = setInterval(loadRooms, 30000);

    return () => clearInterval(interval);
  }, [userId]);

  return { rooms, loading, error, refetch: () => setLoading(true) };
}

