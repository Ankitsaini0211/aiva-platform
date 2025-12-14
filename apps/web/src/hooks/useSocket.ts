import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = (url: string, userId?: string) => {
    const [connected, setConnected] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (!userId) {
            console.log('⚠️ No userId provided, skipping Socket.IO connection');
            return;
        }

        console.log(`🔌 Connecting to Socket.IO as user: ${userId}`);

        const socket = io(url, {
            query: { userId }, // Send userId in query params
            auth: { userId },   // Also in auth for compatibility
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('✅ Socket.IO connected!', socket.id);
            setConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('❌ Socket.IO disconnected');
            setConnected(false);
        });

        socket.on('error', (error: any) => {
            console.error('❌ Socket.IO error:', error);
        });

        return () => {
            console.log('🔌 Disconnecting Socket.IO');
            socket.disconnect();
        };
    }, [url, userId]);

    const emit = (event: string, data: any) => {
        if (socketRef.current?.connected) {
            console.log(`📤 Emitting ${event}:`, data);
            socketRef.current.emit(event, data);
        } else {
            console.warn('⚠️ Socket not connected, cannot emit:', event);
        }
    };

    const on = (event: string, handler: (data: any) => void) => {
        socketRef.current?.on(event, handler);
    };

    const off = (event: string, handler?: (data: any) => void) => {
        socketRef.current?.off(event, handler);
    };

    return {
        socket: socketRef.current,
        connected,
        emit,
        on,
        off,
    };
};
