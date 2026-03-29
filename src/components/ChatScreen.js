import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { fetchGroqChatResponse } from '../api/groq';

const ChatScreen = ({ route, navigation, chats, updateChatMessages, createNewChat }) => {
  const { chatId } = route.params || {};
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef();

  const chat = chats.find((c) => c.id === chatId);
  const messages = chat ? chat.messages : [];

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    let targetChatId = chatId;
    if (!targetChatId) {
      targetChatId = createNewChat();
      navigation.navigate('Chat', { chatId: targetChatId });
    }

    const newUserMessage = { role: 'user', content: inputText.trim() };
    const updatedMessages = [...messages, newUserMessage];

    setInputText('');
    setIsLoading(true);
    updateChatMessages(targetChatId, updatedMessages);

    try {
      const assistantResponse = await fetchGroqChatResponse(updatedMessages);
      const newAssistantMessage = { role: 'assistant', content: assistantResponse };
      updateChatMessages(targetChatId, [...updatedMessages, newAssistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage = { role: 'assistant', content: 'Lo siento, hubo un error al conectar con Groq.' };
      updateChatMessages(targetChatId, [...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.length === 0 && (
          <View style={styles.emptyContainer}>
            <Image source={require('../assets/logo.png')} style={styles.emptyLogo} resizeMode="contain" />
            <Text style={styles.emptyText}>¿En qué puedo ayudarte hoy?</Text>
          </View>
        )}
        {messages.map((msg, index) => (
          <View
            key={index}
            style={[
              styles.messageBubble,
              msg.role === 'user' ? styles.userBubble : styles.botBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                msg.role === 'user' ? styles.userText : styles.botText,
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}
        {isLoading && (
          <View style={[styles.messageBubble, styles.botBubble]}>
            <ActivityIndicator size="small" color="#000" />
          </View>
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={styles.sendButtonText}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  messagesContainer: { flex: 1 },
  messagesContent: { padding: 16, paddingBottom: 24 },
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 20, marginBottom: 8 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#007AFF', borderBottomRightRadius: 4 },
  botBubble: { alignSelf: 'flex-start', backgroundColor: '#F2F2F7', borderBottomLeftRadius: 4 },
  messageText: { fontSize: 16, lineHeight: 20 },
  userText: { color: '#FFFFFF' },
  botText: { color: '#000000' },
  inputContainer: { flexDirection: 'row', padding: 12, borderTopWidth: 0.5, borderTopColor: '#E5E5EA', backgroundColor: '#FFFFFF', alignItems: 'flex-end' },
  input: { flex: 1, backgroundColor: '#F2F2F7', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, maxHeight: 120 },
  sendButton: { marginLeft: 8, marginBottom: 4, backgroundColor: '#007AFF', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  sendButtonDisabled: { opacity: 0.5 },
  sendButtonText: { color: '#FFFFFF', fontWeight: '600' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyLogo: { width: 150, height: 150, marginBottom: 20 },
  emptyText: { fontSize: 18, color: '#8E8E93', fontWeight: '500' },
});

export default ChatScreen;
