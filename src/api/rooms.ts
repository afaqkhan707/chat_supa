import { supabase } from './supabaseClient';
import { storage } from '../storage/mmkv';
import { cacheKeys } from '../storage/mmkv';

export interface Room {
  id: string;
  name?: string;
  created_by: string;
  created_at: string;
  updated_at?: string;
}

export async function createRoom(userId: string, name?: string) {
  const { data, error } = await supabase
    .from('rooms')
    .insert([{
      created_by: userId,
      name: name || `Room ${Date.now()}`,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getRooms(userId: string) {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('created_by', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getRoom(roomId: string) {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteRoom(roomId: string) {
  // Delete all messages in room
  await supabase.from('messages').delete().eq('room_id', roomId);

  // Delete room
  const { error } = await supabase
    .from('rooms')
    .delete()
    .eq('id', roomId);

  if (error) throw error;
}

