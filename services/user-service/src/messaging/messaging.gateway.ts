import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:5174', 'http://localhost:5175', 'http://localhost:5173'],
        credentials: true,
    },
})
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private userSockets: Map<string, string> = new Map(); // userId -> socketId

    async handleConnection(client: Socket) {
        const userId = client.handshake.auth?.userId || client.handshake.query?.userId;
        if (userId) {
            this.userSockets.set(userId as string, client.id);
            console.log(`✅ User ${userId} connected with socket ${client.id}`);
            console.log(`📊 Total connected users: ${this.userSockets.size}`);
        }
    }

    async handleDisconnect(client: Socket) {
        const userId = Array.from(this.userSockets.entries())
            .find(([_, socketId]) => socketId === client.id)?.[0];

        if (userId) {
            this.userSockets.delete(userId);
            console.log(`❌ User ${userId} disconnected`);
            console.log(`📊 Total connected users: ${this.userSockets.size}`);
        }
    }

    @SubscribeMessage('message:send')
    async handleSendMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; content: string; messageType?: string; conversationId?: string }
    ) {
        try {
            const senderId = client.handshake.auth?.userId || client.handshake.query?.userId as string;
            if (!senderId) {
                console.error('❌ No senderId in message:send');
                client.emit('error', { message: 'Unauthorized' });
                return;
            }

            console.log(`📨 Message from ${senderId} to ${data.recipientId}: "${data.content}"`);

            // Create a simple message object (no database)
            const message = {
                id: `msg-${Date.now()}-${Math.random()}`,
                conversationId: data.conversationId || `conv-${senderId}-${data.recipientId}`,
                senderId: senderId,
                content: data.content,
                messageType: data.messageType || 'text',
                metadata: {},
                createdAt: new Date().toISOString(),
            };

            // Send back to sender (confirmation)
            console.log(`📤 Sending message back to sender ${senderId}`);
            client.emit('message:received', message);

            // Send to recipient if online
            const recipientSocketId = this.userSockets.get(data.recipientId);
            if (recipientSocketId) {
                console.log(`📬 Sending message to recipient ${data.recipientId} (socket: ${recipientSocketId})`);
                this.server.to(recipientSocketId).emit('message:received', message);
            } else {
                console.log(`⚠️ Recipient ${data.recipientId} is offline`);
            }

            return { success: true, message };
        } catch (error) {
            console.error('❌ Error sending message:', error);
            client.emit('error', { message: 'Failed to send message' });
        }
    }

    @SubscribeMessage('typing:start')
    async handleTypingStart(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; conversationId: string }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);
        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('typing:start', {
                conversationId: data.conversationId,
                userId: client.handshake.auth?.userId || client.handshake.query?.userId,
            });
        }
    }

    @SubscribeMessage('typing:stop')
    async handleTypingStop(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; conversationId: string }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);
        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('typing:stop', {
                conversationId: data.conversationId,
                userId: client.handshake.auth?.userId || client.handshake.query?.userId,
            });
        }
    }
}
