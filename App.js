import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer, DrawerActions } from '@react-navigation/native';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { StyleSheet, View, Text, TouchableOpacity, Image, StatusBar, SafeAreaView } from 'react-native';
import ChatScreen from './src/components/ChatScreen';
import { useChatStorage } from './src/hooks/useChatStorage';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const SplashScreen = () => (
  <View style={styles.splashContainer}>
    <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
    <Image source={require('./src/assets/logo.png')} style={styles.splashLogo} resizeMode="contain" />
    <Text style={styles.splashTitle}>RizzGPT</Text>
  </View>
);

const CustomDrawerContent = (props) => {
  const { chats, createNewChat, deleteChat } = props.extraData;
  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContent}>
      <View style={styles.drawerHeader}>
        <Image source={require('./src/assets/logo.png')} style={styles.drawerLogo} resizeMode="contain" />
        <Text style={styles.drawerTitle}>RizzGPT</Text>
      </View>
      <TouchableOpacity style={styles.newChatButton} onPress={() => {
        const newId = createNewChat();
        props.navigation.navigate('Chat', { chatId: newId });
        props.navigation.closeDrawer();
      }}>
        <Text style={styles.newChatButtonText}>+ Nuevo Chat</Text>
      </TouchableOpacity>
      <View style={styles.chatListContainer}>
        {chats.map((chat) => (
          <View key={chat.id} style={styles.chatItemWrapper}>
            <TouchableOpacity style={styles.chatItem} onPress={() => {
              props.navigation.navigate('Chat', { chatId: chat.id });
              props.navigation.closeDrawer();
            }}>
              <Text style={styles.chatItemText} numberOfLines={1}>{chat.title}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteChat(chat.id)} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </DrawerContentScrollView>
  );
};

const ChatStack = ({ route, navigation, extraData }) => {
  const { chats, updateChatMessages, createNewChat } = extraData;
  return (
    <Stack.Navigator screenOptions={{
      headerStyle: { backgroundColor: '#FFFFFF', borderBottomWidth: 0.5, borderBottomColor: '#E5E5EA' },
      headerTitleAlign: 'center',
      headerTitle: () => <Image source={require('./src/assets/logo.png')} style={styles.headerLogo} resizeMode="contain" />,
      headerLeft: () => (
        <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={{ fontSize: 24, color: '#007AFF' }}>☰</Text>
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity style={{ marginRight: 16 }} onPress={() => {
          const newId = createNewChat();
          navigation.navigate('Chat', { chatId: newId });
        }}>
          <Text style={{ fontSize: 24, color: '#007AFF' }}>+</Text>
        </TouchableOpacity>
      )
    }}>
      <Stack.Screen name="Chat">
        {(props) => <ChatScreen {...props} chats={chats} updateChatMessages={updateChatMessages} createNewChat={createNewChat} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

export default function App() {
  const { chats, createNewChat, updateChatMessages, deleteChat } = useChatStorage();
  const [isReady, setIsReady] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setIsReady(true), 2000); return () => clearTimeout(timer); }, []);
  if (!isReady) return <SplashScreen />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <NavigationContainer>
        <Drawer.Navigator drawerContent={(props) => <CustomDrawerContent {...props} extraData={{ chats, createNewChat, deleteChat }} />} screenOptions={{ headerShown: false, drawerStyle: { width: '80%', backgroundColor: '#F2F2F7' } }}>
          <Drawer.Screen name="ChatStack">
            {(props) => <ChatStack {...props} extraData={{ chats, updateChatMessages, createNewChat }} />}
          </Drawer.Screen>
        </Drawer.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashContainer: { flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  splashLogo: { width: 200, height: 200 },
  splashTitle: { fontSize: 32, fontWeight: 'bold', marginTop: 20, color: '#000000' },
  drawerContent: { paddingTop: 20 },
  drawerHeader: { padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E5E5EA', marginBottom: 10 },
  drawerLogo: { width: 60, height: 60 },
  drawerTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 10, color: '#000000' },
  newChatButton: { backgroundColor: '#007AFF', margin: 16, padding: 12, borderRadius: 12, alignItems: 'center' },
  newChatButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  chatListContainer: { paddingHorizontal: 16 },
  chatItemWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, backgroundColor: '#FFFFFF', borderRadius: 10, paddingRight: 12 },
  chatItem: { flex: 1, padding: 12 },
  chatItemText: { fontSize: 16, color: '#000000' },
  deleteButton: { padding: 8 },
  deleteButtonText: { color: '#FF3B30', fontSize: 18, fontWeight: '600' },
  headerLogo: { width: 40, height: 40 },
});
