import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PresenceService } from './presence.service';

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:19006'],
        credentials: true,
    },
})
export class PresenceGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(private presenceService: PresenceService) { }

    async handleConnection(client: Socket) {
        const userId = client.handshake.auth?.userId || client.handshake.query?.userId;

        if (userId) {
            await this.presenceService.setUserOnline(userId as string, client.id);

            // Broadcast to all clients that this user is online
            this.server.emit('presence:status', {
                userId,
                status: 'online',
                lastSeen: new Date(),
            });

            console.log(`User ${userId} is now online`);
        }
    }

    async handleDisconnect(client: Socket) {
        const userId = client.handshake.auth?.userId || client.handshake.query?.userId;

        if (userId) {
            await this.presenceService.setUserOffline(userId as string);

            // Broadcast to all clients that this user is offline
            this.server.emit('presence:status', {
                userId,
                status: 'offline',
                lastSeen: new Date(),
            });

            console.log(`User ${userId} is now offline`);
        }
    }

    @SubscribeMessage('presence:request')
    async handlePresenceRequest(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { userIds: string[] }
    ) {
        const presenceData = await this.presenceService.getMultipleUserPresence(data.userIds);
        client.emit('presence:update', presenceData);
    }
}
