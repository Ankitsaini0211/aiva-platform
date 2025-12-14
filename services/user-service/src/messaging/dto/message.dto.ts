export class CreateMessageDto {
    content: string;
    messageType: 'text' | 'image' | 'call';
    metadata?: Record<string, any>;
}

export class SendMessageDto {
    conversationId?: string;
    recipientId?: string;
    content: string;
    messageType?: 'text' | 'image' | 'call';
    metadata?: Record<string, any>;
}

export class MessageDto {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    messageType: string;
    metadata: Record<string, any>;
    createdAt: Date;
}

export class ConversationDto {
    id: string;
    participant1Id: string;
    participant2Id: string;
    otherUser?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatarUrl?: string;
    };
    lastMessage?: MessageDto;
    unreadCount: number;
    createdAt: Date;
    updatedAt: Date;
}
