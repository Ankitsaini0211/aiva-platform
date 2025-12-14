import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert, Chip, Avatar } from '@mui/material';
import { SmartToy, Send, Psychology } from '@mui/icons-material';

import { useAuth } from '../contexts/AuthContext';

export const AIAssistantPage: React.FC = () => {
    const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai'; content: string }>>([
        { role: 'ai', content: 'Hi, I’m AIVA, your AI productivity assistant.\nI help you plan meetings, manage tasks, draft emails, and make smarter decisions—right inside your workspace.\nWhat would you like to do?' }
    ]);
    const [input, setInput] = useState('');

    const [loading, setLoading] = useState(false);
    const { accessToken: token } = useAuth(); // Alias to token
    // Removed local getAIResponse logic

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user' as const, content: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setLoading(true);

        try {
            // Call Real Backend
            const res = await fetch('http://localhost:3002/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Use real token
                },
                body: JSON.stringify({ message: currentInput })
            });

            if (!res.ok) {
                const errText = await res.text();
                console.error('AI Error Status:', res.status, errText);
                throw new Error(`Server Error: ${res.status}`);
            }

            const data = await res.json();
            const aiResponse = { role: 'ai' as const, content: data.response || "No response received." };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error('AI Network/Parse Error:', error);
            // @ts-ignore
            const msg = error.message && error.message.includes('Server Error') ? error.message : "Network error - Check Backend Console or CORS.";
            setMessages(prev => [...prev, { role: 'ai', content: msg }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1">
                    AI Assistant
                </Typography>
                <Chip
                    icon={<Psychology sx={{ fontSize: 16 }} />}
                    label="Intelligent"
                    color="success"
                    size="small"
                    sx={{ ml: 2 }}
                />
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                    <strong>AI-Powered Productivity:</strong> This assistant integrates with your calendar, tasks, and communication to provide intelligent suggestions and automation.
                </Typography>
            </Alert>

            <Paper elevation={3} sx={{ height: 'calc(100vh - 300px)', display: 'flex', flexDirection: 'column' }}>
                {/* Messages */}
                <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
                    {messages.map((msg, idx) => (
                        <Box
                            key={idx}
                            sx={{
                                display: 'flex',
                                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                mb: 2,
                                gap: 1,
                            }}
                        >
                            {msg.role === 'ai' && (
                                <Avatar sx={{ bgcolor: 'primary.main' }}>
                                    <SmartToy />
                                </Avatar>
                            )}
                            <Paper
                                sx={{
                                    p: 2,
                                    maxWidth: '70%',
                                    bgcolor: msg.role === 'user' ? 'primary.main' : 'grey.100',
                                    color: msg.role === 'user' ? 'white' : 'text.primary',
                                    whiteSpace: 'pre-wrap',
                                }}
                            >
                                <Typography variant="body1">{msg.content}</Typography>
                            </Paper>
                            {msg.role === 'user' && (
                                <Avatar sx={{ bgcolor: 'secondary.main' }}>U</Avatar>
                            )}
                        </Box>
                    ))}
                </Box>

                {/* Input */}
                <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
                    <TextField
                        fullWidth
                        placeholder="Ask the AI to schedule meetings, create tasks, draft emails..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        multiline
                        maxRows={3}
                    />
                    <Button variant="contained" onClick={handleSend} endIcon={<Send />}>
                        Send
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};
