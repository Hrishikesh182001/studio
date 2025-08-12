"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { reflectOnChatHistory } from "@/ai/flows/reflect-on-chat-history";
import type { Chat, Message } from "@/lib/types";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatView from "@/components/chat/ChatView";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

const initialChats: Chat[] = [
  {
    id: "chat-1",
    title: "Welcome to ChatFlow!",
    createdAt: Date.now(),
    messages: [
      {
        id: "msg-1",
        text: "Hello! I'm ChatFlow, your AI assistant. How can I help you today?",
        sender: "bot",
        timestamp: Date.now(),
      },
    ],
  },
];

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const savedChats = localStorage.getItem("chatflow_chats");
      if (savedChats) {
        setChats(JSON.parse(savedChats));
      } else {
        setChats(initialChats);
      }
    } catch (error) {
      console.error("Failed to parse chats from localStorage", error);
      setChats(initialChats);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
        localStorage.setItem("chatflow_chats", JSON.stringify(chats));
    }
  }, [chats, isClient]);
  
  useEffect(() => {
    const chatIdFromUrl = Array.isArray(params.chatId) ? params.chatId[0] : null;

    if (chats.length > 0) {
      const chatExists = chats.some(c => c.id === chatIdFromUrl);
      
      if (chatIdFromUrl && chatExists) {
        setActiveChatId(chatIdFromUrl);
      } else {
        const sortedChats = [...chats].sort((a, b) => b.createdAt - a.createdAt);
        const latestChatId = sortedChats[0].id;
        if (activeChatId !== latestChatId) {
            router.replace(`/chat/${latestChatId}`);
        }
      }
    }
  }, [params.chatId, chats, router, activeChatId]);


  const handleNewChat = () => {
    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      title: "New Conversation",
      createdAt: Date.now(),
      messages: [
        {
          id: `msg-${Date.now()}`,
          text: "Hi there! I'm ready to chat. What's on your mind?",
          sender: "bot",
          timestamp: Date.now(),
        },
      ],
    };
    setChats((prevChats) => [newChat, ...prevChats]);
    router.push(`/chat/${newChat.id}`);
  };

  const handleSendMessage = async (text: string) => {
    if (!activeChatId) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      text,
      sender: "user",
      timestamp: Date.now(),
    };

    const updatedChats = chats.map((chat) =>
      chat.id === activeChatId
        ? { ...chat, messages: [...chat.messages, userMessage] }
        : chat
    );
    setChats(updatedChats);
    setIsTyping(true);

    try {
      const activeChat = updatedChats.find(c => c.id === activeChatId);
      if (!activeChat) throw new Error("Active chat not found");

      const chatHistory = activeChat.messages
        .map(m => `${m.sender === 'user' ? 'User' : 'Chatbot'}: ${m.text}`)
        .join('\n');

      const result = await reflectOnChatHistory({
        chatHistory,
        userMessage: text,
      });

      const botMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        text: result.response,
        sender: "bot",
        timestamp: Date.now(),
      };

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === activeChatId
            ? { ...chat, messages: [...chat.messages, botMessage] }
            : chat
        )
      );

    } catch (error) {
        console.error("AI Error:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "The chatbot is having trouble responding. Please try again."
        });
        setChats(currentChats => currentChats.map(chat => 
            chat.id === activeChatId 
            ? {...chat, messages: chat.messages.filter(m => m.id !== userMessage.id)} 
            : chat
        ));
    } finally {
        setIsTyping(false);
    }
  };

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  
  if (!user || !isClient) return null;

  return (
    <>
      <ChatSidebar chats={chats} activeChatId={activeChatId} onNewChat={handleNewChat} />
      <ChatView 
          chat={activeChat}
          isTyping={isTyping}
          onSendMessage={handleSendMessage}
      />
    </>
  );
}
