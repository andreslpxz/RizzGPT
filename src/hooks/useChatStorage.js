import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@rizzgpt_chats';

export const useChatStorage = () => {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setChats(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load chats', e);
    }
  };

  const saveChats = async (updatedChats) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedChats));
      setChats(updatedChats);
    } catch (e) {
      console.error('Failed to save chats', e);
    }
  };

  const createNewChat = useCallback(() => {
    const newId = Date.now().toString();
    const newChat = {
      id: newId,
      title: 'Nuevo Chat',
      messages: []
    };
    const updatedChats = [newChat, ...chats];
    saveChats(updatedChats);
    setCurrentChatId(newId);
    return newId;
  }, [chats]);

  const updateChatMessages = async (chatId, messages) => {
    const updatedChats = chats.map(chat => {
      if (chat.id === chatId) {
        let title = chat.title;
        if (chat.messages.length === 0 && messages.length > 0) {
          const firstUserMessage = messages.find(m => m.role === 'user');
          if (firstUserMessage) {
            title = firstUserMessage.content.substring(0, 30);
            if (firstUserMessage.content.length > 30) title += '...';
          }
        }
        return { ...chat, messages, title };
      }
      return chat;
    });
    await saveChats(updatedChats);
  };

  const deleteChat = async (chatId) => {
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    await saveChats(updatedChats);
    if (currentChatId === chatId) {
      setCurrentChatId(null);
    }
  };

  const getCurrentChat = () => chats.find(chat => chat.id === currentChatId);

  return {
    chats,
    currentChatId,
    setCurrentChatId,
    createNewChat,
    updateChatMessages,
    deleteChat,
    currentChat: getCurrentChat()
  };
};
