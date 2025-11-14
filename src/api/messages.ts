import { supabase } from './supabaseClient';
import { storage } from '../storage/mmkv';
import { cacheKeys } from '../storage/mmkv';

export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface Message {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  status: MessageStatus;
  created_at: string;
}

export async function getMessages(roomId: string) {
  const cached = storage.getString(cacheKeys.messages(roomId));
  let cachedMessages: Message[] = [];

  if (cached) {
    try {
      cachedMessages = JSON.parse(cached);
    } catch (e) {
      // Invalid cache
    }
  }

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true });

  if (error) {
    // Return cached if available
    if (cachedMessages.length > 0) return cachedMessages;
    throw error;
  }

  const messages = (data || []) as Message[];
  
  // Cache last 100 messages
  const messagesToCache = messages.slice(-100);
  storage.set(cacheKeys.messages(roomId), JSON.stringify(messagesToCache));
  storage.set(cacheKeys.lastSync(roomId), Date.now().toString());

  return messages;
}

export async function sendMessage(
  roomId: string,
  userId: string,
  content: string
): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert([{
      room_id: roomId,
      user_id: userId,
      content,
      status: 'sent',
    }])
    .select()
    .single();

  if (error) throw error;

  // Update room's updated_at timestamp
  await supabase
    .from('rooms')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', roomId);

  // Update to delivered on success
  if (data) {
    await supabase
      .from('messages')
      .update({ status: 'delivered' })
      .eq('id', data.id);
  }

  return data as Message;
}

export async function markMessagesAsRead(roomId: string, userId: string) {
  const { error } = await supabase
    .from('messages')
    .update({ status: 'read' })
    .eq('room_id', roomId)
    .neq('user_id', userId)
    .eq('status', 'delivered');

  if (error) throw error;
}

export async function deleteMessage(messageId: string, userId: string) {
  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId)
    .eq('user_id', userId);

  if (error) throw error;
}

export function subscribeToMessages(
  roomId: string,
  callback: (message: Message) => void
) {
  const channel = supabase
    .channel(`messages:${roomId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        callback(payload.new as Message);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        callback(payload.new as Message);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

