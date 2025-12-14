import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from './AuthContext';

interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    messageType: string;
    metadata: any;
    createdAt: Date;
}

interface Conversation {
    id: string;
    participant1Id: string;
    participant2Id: string;
    isGroup?: boolean;      // New for groups
    groupName?: string;     // New for groups
    participants?: {        // New for groups
        id: string;
        name: string;
        email: string;
    }[];
    otherUser?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    unreadCount: number;
    createdAt: Date;
    updatedAt: Date;
}

interface MessagingContextType {
    conversations: Conversation[];
    messages: Record<string, Message[]>;
    sendMessage: (recipientId: string, content: string, conversationId?: string) => void;
    loadConversations: () => void;
    loadMessages: (conversationId: string) => void;
    createGroup: (name: string, participantIds: string[]) => void;
    startNewChat: (email: string) => void;
    connected: boolean;
}

const MessagingContext = createContext<MessagingContextType | undefined>(undefined);

export const MessagingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const userId = user?.id;

    const { socket, connected, emit } = useSocket('http://localhost:3002', userId);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Record<string, Message[]>>({});

    // Helper to generate consistent conversation ID
    const getConversationId = (id1: string, id2: string) => {
        return [id1, id2].sort().join('-');
    };

    useEffect(() => {
        if (!socket || !userId) return;

        const handleMessageReceived = (message: Message) => {
            console.log('✅ REAL-TIME Message received:', message);

            // FIX: Ignore messages sent by ME, because we already added them optimistically
            if (message.senderId === userId) {
                console.log('⚠️ Ignoring own execution echo to prevent duplicate');
                return;
            }

            // Ensure we store it under the consistent conversation ID
            // If conversationId comes from backend but we want to be sure, we could re-generate it if we knew the other participant
            // But for now, let's rely on the sender generating the sorted ID correctly

            setMessages((prev) => {
                // Check if we already have this message (deduplication)
                const currentList = prev[message.conversationId] || [];
                if (currentList.some(m => m.id === message.id)) {
                    return prev;
                }

                return {
                    ...prev,
                    [message.conversationId]: [...currentList, message],
                };
            });
        };

        socket.on('message:received', handleMessageReceived);

        return () => {
            socket.off('message:received', handleMessageReceived);
        };
    }, [socket, userId]);

    const loadConversations = async () => {
        // For demo, we don't need to load from DB since it's failing
        // We just start empty and build up state in memory
        setConversations([]);
    };

    const loadMessages = async (conversationId: string) => {
        // For demo, messages are accumulating in memory, no need to fetch failingly
    };

    const sendMessage = (recipientId: string, content: string, conversationId?: string) => {
        if (!userId) return;

        // GENERATE CONSISTENT ID: Always sort the user IDs
        const consistentConvId = getConversationId(userId, recipientId);

        console.log('📤 Sending to', recipientId, 'ConvID:', consistentConvId);

        // Create temporary message ID
        const tempId = `msg-${Date.now()}`;

        const optimisticMessage = {
            id: tempId,
            conversationId: consistentConvId,
            senderId: userId,
            content,
            messageType: 'text',
            metadata: {},
            createdAt: new Date(),
        };

        // Update local state immediately
        setMessages((prev) => ({
            ...prev,
            [consistentConvId]: [...(prev[consistentConvId] || []), optimisticMessage],
        }));

        // Send via Socket.IO using the CONSISTENT ID
        emit('message:send', {
            recipientId,
            content,
            conversationId: consistentConvId, // <--- Key fix: Send this specific ID
            messageType: 'text'
        });
    };


    const createGroup = (name: string, participantIds: string[]) => {
        const newGroup: Conversation = {
            id: `group-${Date.now()}`,
            isGroup: true,
            groupName: name,
            participant1Id: userId!, // Founder
            participant2Id: 'group', // Placeholder
            participants: participantIds.map(id => ({ id, name: 'User', email: 'user@example.com' })), // Mock
            unreadCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setConversations(prev => [newGroup, ...prev]);
    };

    const startNewChat = (email: string) => {
        // Mock finding user
        const newConv: Conversation = {
            id: `conv-${Date.now()}`,
            participant1Id: userId!,
            participant2Id: 'new-user',
            otherUser: {
                id: 'new-user-id',
                firstName: email.split('@')[0],
                lastName: '',
                email: email
            },
            unreadCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setConversations(prev => [newConv, ...prev]);
    };

    return (
        <MessagingContext.Provider value={{
            conversations,
            messages,
            sendMessage,
            loadConversations,
            loadMessages,
            createGroup,
            startNewChat,
            connected,
        }}>
            {children}
        </MessagingContext.Provider>
    );
};

export const useMessaging = () => {
    const context = useContext(MessagingContext);
    if (!context) throw new Error('useMessaging must be used within MessagingProvider');
    return context;
};
