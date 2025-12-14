import React, { useRef, useEffect, useState } from 'react';
import { Box, Button, Paper, Typography, IconButton } from '@mui/material';
import { Mic, MicOff, Videocam, VideocamOff, CallEnd } from '@mui/icons-material';
import Peer from 'simple-peer';
import { useSocket } from '../hooks/useSocket';

interface VideoCallProps {
    recipientId: string;
    userId: string;
    onEndCall: () => void;
}

export const VideoCall: React.FC<VideoCallProps> = ({ recipientId, userId, onEndCall }) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const [peer, setPeer] = useState<Peer.Instance | null>(null);
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [audioEnabled, setAudioEnabled] = useState(true);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [callState, setCallState] = useState<'connecting' | 'connected' | 'ended'>('connecting');

    const { socket, emit, on } = useSocket('http://localhost:3002', userId);

    useEffect(() => {
        const initCall = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setLocalStream(stream);

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                // Register for WebRTC
                emit('webrtc:register', { userId });

                // Create peer connection as initiator
                const p = new Peer({
                    initiator: true,
                    trickle: false,
                    stream,
                    config: {
                        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
                    },
                });

                p.on('signal', (data) => {
                    emit('call:offer', { recipientId, offer: data });
                });

                p.on('stream', (remoteStream) => {
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteStream;
                        setCallState('connected');
                    }
                });

                setPeer(p);

                // Initiate call
                emit('call:initiate', { recipientId, callerId: userId });
            } catch (error) {
                console.error('Failed to get media:', error);
                alert('Failed to access camera/microphone');
                onEndCall();
            }
        };

        initCall();

        return () => {
            localStream?.getTracks().forEach(track => track.stop());
            peer?.destroy();
        };
    }, []);

    useEffect(() => {
        if (!socket || !peer) return;

        const cleanup1 = on('call:answer', ({ answer }: any) => {
            peer.signal(answer);
        });

        const cleanup2 = on('call:ice-candidate', ({ candidate }: any) => {
            if (candidate) {
                peer.signal(candidate);
            }
        });

        const cleanup3 = on('call:ended', () => {
            setCallState('ended');
            onEndCall();
        });

        return () => {
            cleanup1();
            cleanup2();
            cleanup3();
        };
    }, [socket, peer, on]);

    const toggleAudio = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setAudioEnabled(!audioEnabled);
        }
    };

    const toggleVideo = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setVideoEnabled(!videoEnabled);
        }
    };

    const endCall = () => {
        emit('call:end', { recipientId });
        localStream?.getTracks().forEach(track => track.stop());
        peer?.destroy();
        onEndCall();
    };

    return (
        <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'black', zIndex: 9999 }}>
            <Paper sx={{ height: '100%', position: 'relative', bgcolor: 'black' }}>
                {/* Remote Video (main) */}
                <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                    }}
                />

                {/* Local Video (small) */}
                <Box sx={{ position: 'absolute', top: 20, right: 20, width: 200, height: 150, borderRadius: 2, overflow: 'hidden', border: '2px solid white' }}>
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                        }}
                    />
                </Box>

                {/* Call State */}
                <Box sx={{ position: 'absolute', top: 20, left: 20, color: 'white' }}>
                    <Typography variant="h6">
                        {callState === 'connecting' ? 'Connecting...' : callState === 'connected' ? 'Connected' : 'Call Ended'}
                    </Typography>
                </Box>

                {/* Controls */}
                <Box sx={{ position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
                    <IconButton onClick={toggleAudio} sx={{ bgcolor: audioEnabled ? 'rgba(255,255,255,0.2)' : 'error.main', color: 'white' }}>
                        {audioEnabled ? <Mic /> : <MicOff />}
                    </IconButton>
                    <IconButton onClick={toggleVideo} sx={{ bgcolor: videoEnabled ? 'rgba(255,255,255,0.2)' : 'error.main', color: 'white' }}>
                        {videoEnabled ? <Videocam /> : <VideocamOff />}
                    </IconButton>
                    <IconButton onClick={endCall} sx={{ bgcolor: 'error.main', color: 'white' }}>
                        <CallEnd />
                    </IconButton>
                </Box>
            </Paper>
        </Box>
    );
};
