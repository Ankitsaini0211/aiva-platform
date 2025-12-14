import React, { useEffect, useState, useRef } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Avatar,
    IconButton,
    Chip,
    InputAdornment,
    Divider,
    Menu,
    MenuItem,
    ListItemIcon,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from '@mui/material';
import {
    Send,
    Circle,
    Search,
    MoreVert,
    AttachFile,
    EmojiEmotions,
    Check,
    DoneAll,
    Add,
    GroupAdd,
    PersonAdd
} from '@mui/icons-material';
import { useMessaging } from '../contexts/MessagingContext';
import { useAuth } from '../contexts/AuthContext';

export const MessagesPage: React.FC = () => {
    const { user } = useAuth();
    const {
        conversations,
        messages,
        sendMessage,
        loadConversations,
        loadMessages,
        createGroup,
        startNewChat,
        connected
    } = useMessaging();

    const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
    const [messageInput, setMessageInput] = useState('');
    const [recipientId, setRecipientId] = useState('');
    const messagesEndRef = useRef<null | HTMLDivElement>(null);

    // feature state
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [openNewChat, setOpenNewChat] = useState(false);
    const [openNewGroup, setOpenNewGroup] = useState(false);
    const [newChatEmail, setNewChatEmail] = useState('');
    const [groupName, setGroupName] = useState('');

    // Determine other user for demo
    const otherUser = user?.email === 'ankit@example.com'
        ? { id: 'a1b2c3d4-e5f6-4789-0123-456789abcdef', name: 'Demo User', email: 'demo@example.com' }
        : { id: '59eef989-3dca-4e08-9ed0-b600fb824601', name: 'Ankit Sharma', email: 'ankit@example.com' };

    useEffect(() => {
        loadConversations();
        setRecipientId(otherUser.id);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSelectConversation = (conversationId: string) => {
        setSelectedConversation(conversationId);
        loadMessages(conversationId);
    };

    const handleSendMessage = () => {
        if (!messageInput.trim()) return;

        let targetRecipient = recipientId;
        if (selectedConversation) {
            const conv = conversations.find(c => c.id === selectedConversation);
            if (conv) {
                targetRecipient = conv.participant1Id === user?.id ? conv.participant2Id : conv.participant1Id;
            }
        }

        sendMessage(targetRecipient, messageInput);
        setMessageInput('');
    };

    // Helper to match Context logic
    const getConsistentId = (id1?: string, id2?: string) => {
        if (!id1 || !id2) return null;
        return [id1, id2].sort().join('-');
    };

    // Get messages using the CONSISTENT ID
    const displayConversationId = selectedConversation || getConsistentId(user?.id, recipientId);
    const currentMessages = displayConversationId ? messages[displayConversationId] || [] : [];

    // Group messages by date
    const groupMessagesByDate = (msgs: any[]) => {
        const grouped: { [key: string]: any[] } = {};
        msgs.forEach(msg => {
            const date = new Date(msg.createdAt).toLocaleDateString();
            if (!grouped[date]) grouped[date] = [];
            grouped[date].push(msg);
        });
        return grouped;
    };

    const groupedMessages = groupMessagesByDate(currentMessages);

    // Handlers for New Chat / Group
    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
    };
    const handleOpenNewChat = () => {
        handleMenuClose();
        setOpenNewChat(true);
    };
    const handleOpenNewGroup = () => {
        handleMenuClose();
        setOpenNewGroup(true);
    };
    const submitNewChat = () => {
        if (newChatEmail) {
            startNewChat(newChatEmail);
            setOpenNewChat(false);
            setNewChatEmail('');
        }
    };
    const submitNewGroup = () => {
        if (groupName) {
            // For demo, just add the other user + maybe dummy
            createGroup(groupName, [otherUser.id]);
            setOpenNewGroup(false);
            setGroupName('');
        }
    };

    return (
        <Box sx={{ height: '100vh', display: 'flex', bgcolor: '#f3f4f6' }}>
            {/* Sidebar */}
            <Paper
                elevation={0}
                sx={{
                    width: 350,
                    borderRight: '1px solid #e5e7eb',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: 'white'
                }}
            >
                {/* Header */}
                <Box sx={{ p: 2.5, borderBottom: '1px solid #e5e7eb' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827', letterSpacing: '-0.5px' }}>
                            Messages
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Chip
                                icon={<Circle sx={{ fontSize: 8 }} />}
                                label={connected ? 'Connected' : 'Offline'}
                                size="small"
                                sx={{
                                    height: 24,
                                    bgcolor: connected ? '#ecfdf5' : '#fef2f2',
                                    color: connected ? '#059669' : '#dc2626',
                                    fontWeight: 600,
                                    border: '1px solid',
                                    borderColor: connected ? '#a7f3d0' : '#fecaca',
                                    '& .MuiChip-icon': {
                                        color: connected ? '#059669' : '#dc2626'
                                    }
                                }}
                            />
                            <IconButton size="small" onClick={handleMenuClick} sx={{ bgcolor: '#f3f4f6' }}>
                                <Add fontSize="small" />
                            </IconButton>
                        </Box>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            PaperProps={{ sx: { borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' } }}
                        >
                            <MenuItem onClick={handleOpenNewChat}>
                                <ListItemIcon><PersonAdd fontSize="small" /></ListItemIcon>
                                New Chat
                            </MenuItem>
                            <MenuItem onClick={handleOpenNewGroup}>
                                <ListItemIcon><GroupAdd fontSize="small" /></ListItemIcon>
                                Create Group
                            </MenuItem>
                        </Menu>
                    </Box>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Search messages..."
                        value={recipientId}
                        onChange={(e) => setRecipientId(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search fontSize="small" sx={{ color: '#9ca3af' }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#f9fafb',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#e5e7eb' },
                                '&:hover fieldset': { borderColor: '#d1d5db' },
                                '&.Mui-focused fieldset': { borderColor: '#6366f1' }
                            }
                        }}
                    />
                </Box>

                {/* Conversations List */}
                <List sx={{ flex: 1, overflow: 'auto', p: 1 }}>
                    {/* Demo conversation */}
                    <ListItem
                        button
                        sx={{
                            borderRadius: 2,
                            mb: 0.5,
                            '&:hover': { bgcolor: '#f9fafb' },
                            bgcolor: '#f3f4f6'
                        }}
                    >
                        <ListItemAvatar>
                            <Avatar sx={{ bgcolor: '#4f46e5', width: 44, height: 44, fontSize: '1rem' }}>
                                {otherUser.name.charAt(0)}
                            </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1f2937' }}>
                                    {otherUser.name}
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2" sx={{ color: '#6b7280', fontSize: '0.85rem' }} noWrap>
                                    {connected ? 'Active now' : 'Offline'}
                                </Typography>
                            }
                        />
                    </ListItem>

                    {conversations.map((conv) => (
                        <ListItem
                            key={conv.id}
                            button
                            selected={selectedConversation === conv.id}
                            onClick={() => handleSelectConversation(conv.id)}
                            sx={{
                                borderRadius: 2,
                                mb: 0.5,
                                '&:hover': { bgcolor: '#f9fafb' },
                                '&.Mui-selected': { bgcolor: '#eef2ff', '&:hover': { bgcolor: '#e0e7ff' } }
                            }}
                        >
                            <ListItemAvatar>
                                <Avatar sx={{ bgcolor: '#4f46e5', width: 44, height: 44 }}>
                                    {conv.otherUser?.firstName?.charAt(0) || 'U'}
                                </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                                primary={
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1f2937' }}>
                                        {conv.otherUser ? `${conv.otherUser.firstName} ${conv.otherUser.lastName}` : 'Unknown'}
                                    </Typography>
                                }
                                secondary={
                                    <Typography variant="body2" sx={{ color: '#6b7280', fontSize: '0.85rem' }} noWrap>
                                        {conv.otherUser?.email}
                                    </Typography>
                                }
                            />
                            {conv.unreadCount > 0 && (
                                <Chip
                                    label={conv.unreadCount}
                                    size="small"
                                    sx={{
                                        bgcolor: '#4f46e5',
                                        color: 'white',
                                        height: 20,
                                        minWidth: 20,
                                        fontWeight: 600,
                                        fontSize: '0.75rem'
                                    }}
                                />
                            )}
                        </ListItem>
                    ))}
                </List>
            </Paper>

            {/* Chat Area */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
                {/* Chat Header */}
                <Box
                    sx={{
                        p: 2,
                        borderBottom: '1px solid #e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        bgcolor: 'white'
                    }}
                >
                    <Avatar sx={{ bgcolor: '#4f46e5', width: 40, height: 40 }}>
                        {otherUser.name.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#111827' }}>
                            {otherUser.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Circle sx={{ fontSize: 8, color: connected ? '#10b981' : '#d1d5db' }} />
                            <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 500 }}>
                                {connected ? 'Online' : 'Offline'}
                            </Typography>
                        </Box>
                    </Box>
                    <IconButton size="small" sx={{ color: '#6b7280' }}>
                        <Search />
                    </IconButton>
                    <IconButton size="small" sx={{ color: '#6b7280' }}>
                        <MoreVert />
                    </IconButton>
                </Box>

                {/* Messages Area */}
                <Box
                    sx={{
                        flex: 1,
                        p: 3,
                        overflow: 'auto',
                        bgcolor: '#f9fafb', // Clean light gray background
                    }}
                >
                    {Object.keys(groupedMessages).map((date) => (
                        <Box key={date}>
                            {/* Date Separator */}
                            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: '#9ca3af',
                                        fontWeight: 500,
                                        bgcolor: '#e5e7eb',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: 4
                                    }}
                                >
                                    {date}
                                </Typography>
                            </Box>

                            {/* Messages for this date */}
                            {groupedMessages[date].map((msg, idx) => {
                                const isMe = msg.senderId === user?.id;
                                return (
                                    <Box
                                        key={idx}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: isMe ? 'flex-end' : 'flex-start',
                                            mb: 2,
                                        }}
                                    >
                                        <Box sx={{ maxWidth: '65%', position: 'relative' }}>
                                            <Paper
                                                elevation={0}
                                                sx={{
                                                    p: 2,
                                                    bgcolor: isMe ? '#4f46e5' : 'white', // Indigo for me, White for them
                                                    color: isMe ? 'white' : '#1f2937',
                                                    borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px', // Modern distinct shapes
                                                    border: !isMe ? '1px solid #e5e7eb' : 'none',
                                                    boxShadow: !isMe ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : '0 4px 6px -1px rgba(79, 70, 229, 0.1), 0 2px 4px -1px rgba(79, 70, 229, 0.06)',
                                                }}
                                            >
                                                <Typography variant="body1" sx={{ fontSize: '0.95rem', lineHeight: 1.5 }}>
                                                    {msg.content}
                                                </Typography>
                                            </Paper>
                                            <Box sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'center', gap: 0.5, mt: 0.5, px: 0.5 }}>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: '#9ca3af',
                                                        fontSize: '0.7rem',
                                                        fontWeight: 500
                                                    }}
                                                >
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Typography>
                                                {isMe && <Check sx={{ fontSize: 14, color: '#4f46e5' }} />}
                                            </Box>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                    ))}
                    <div ref={messagesEndRef} />
                </Box>

                {/* Input Area */}
                <Box
                    sx={{
                        p: 2,
                        bgcolor: 'white',
                        borderTop: '1px solid #e5e7eb',
                    }}
                >
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: 1.5,
                        bgcolor: '#f9fafb',
                        p: 1,
                        borderRadius: 3,
                        border: '1px solid #e5e7eb'
                    }}>
                        <IconButton size="small" sx={{ color: '#6b7280', mb: 0.5 }}>
                            <AttachFile fontSize="small" />
                        </IconButton>
                        <TextField
                            fullWidth
                            placeholder="Write a message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                            multiline
                            maxRows={4}
                            variant="standard"
                            InputProps={{ disableUnderline: true }}
                            disabled={!connected}
                            sx={{
                                mb: 0.5,
                                '& .MuiInputBase-root': { fontSize: '0.95rem' }
                            }}
                        />
                        <IconButton size="small" sx={{ color: '#6b7280', mb: 0.5 }}>
                            <EmojiEmotions fontSize="small" />
                        </IconButton>
                        <IconButton
                            onClick={handleSendMessage}
                            disabled={!messageInput.trim() || !connected}
                            sx={{
                                bgcolor: '#4f46e5',
                                color: 'white',
                                width: 36,
                                height: 36,
                                mb: 0.5,
                                '&:hover': { bgcolor: '#4338ca' },
                                '&:disabled': { bgcolor: '#e5e7eb', color: '#9ca3af' }
                            }}
                        >
                            <Send sx={{ fontSize: 18 }} />
                        </IconButton>
                    </Box>
                </Box>
            </Box>

            {/* New Chat Dialog */}
            <Dialog open={openNewChat} onClose={() => setOpenNewChat(false)} fullWidth maxWidth="xs">
                <DialogTitle>Start New Chat</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Email Address"
                        type="email"
                        fullWidth
                        variant="outlined"
                        value={newChatEmail}
                        onChange={(e) => setNewChatEmail(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenNewChat(false)}>Cancel</Button>
                    <Button onClick={submitNewChat} variant="contained">Start Chat</Button>
                </DialogActions>
            </Dialog>

            {/* New Group Dialog */}
            <Dialog open={openNewGroup} onClose={() => setOpenNewGroup(false)} fullWidth maxWidth="xs">
                <DialogTitle>Create New Group</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Group Name"
                        type="text"
                        fullWidth
                        variant="outlined"
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        Participants: {otherUser.name} (Demo default)
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenNewGroup(false)}>Cancel</Button>
                    <Button onClick={submitNewGroup} variant="contained">Create Group</Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};
