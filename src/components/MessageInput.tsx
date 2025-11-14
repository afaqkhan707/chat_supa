import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Send } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useColorScheme } from 'react-native';
import { useState } from 'react';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderTopColor: theme.border },
      ]}
    >
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.background,
            color: theme.text,
            borderColor: theme.border,
          },
        ]}
        placeholder="Type a message..."
        placeholderTextColor={theme.textSecondary}
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={1000}
        editable={!disabled}
        onSubmitEditing={handleSend}
      />
      <Pressable
        onPress={handleSend}
        disabled={!message.trim() || disabled}
        style={({ pressed }) => [
          styles.sendButton,
          {
            backgroundColor: theme.primary,
            opacity: (!message.trim() || disabled) ? 0.5 : pressed ? 0.8 : 1,
          },
        ]}
      >
        <Send size={20} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: fontFamily.regular,
    borderWidth: 1,
    maxHeight: 100,
    minHeight: 40,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

