import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:19006'],
        credentials: true,
    },
})
export class WebrtcGateway {
    @WebSocketServer()
    server: Server;

    private userSockets: Map<string, string> = new Map(); // userId -> socketId

    @SubscribeMessage('webrtc:register')
    handleRegister(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { userId: string }
    ) {
        this.userSockets.set(data.userId, client.id);
        console.log(`WebRTC: User ${data.userId} registered with socket ${client.id}`);
    }

    @SubscribeMessage('call:initiate')
    handleCallInitiate(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; callerId: string }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);

        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('call:incoming', {
                callerId: data.callerId,
            });
            console.log(`Call initiated from ${data.callerId} to ${data.recipientId}`);
        } else {
            client.emit('call:error', { message: 'Recipient not available' });
        }
    }

    @SubscribeMessage('call:offer')
    handleCallOffer(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; offer: any }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);

        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('call:offer', {
                offer: data.offer,
                callerId: client.handshake.auth?.userId || client.handshake.query?.userId,
            });
        }
    }

    @SubscribeMessage('call:answer')
    handleCallAnswer(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { callerId: string; answer: any }
    ) {
        const callerSocketId = this.userSockets.get(data.callerId);

        if (callerSocketId) {
            this.server.to(callerSocketId).emit('call:answer', {
                answer: data.answer,
            });
        }
    }

    @SubscribeMessage('call:ice-candidate')
    handleIceCandidate(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string; candidate: any }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);

        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('call:ice-candidate', {
                candidate: data.candidate,
            });
        }
    }

    @SubscribeMessage('call:end')
    handleCallEnd(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { recipientId: string }
    ) {
        const recipientSocketId = this.userSockets.get(data.recipientId);

        if (recipientSocketId) {
            this.server.to(recipientSocketId).emit('call:ended', {});
        }

        client.emit('call:ended', {});
    }
}
