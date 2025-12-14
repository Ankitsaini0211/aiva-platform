import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    AppBar,
    Toolbar,
    Typography,
    Button,
    Container,
    Paper,
    Grid,
    Card,
    CardContent,
    IconButton,
} from '@mui/material';
import {
    Message as MessageIcon,
    VideoCall as VideoIcon,
    CalendarMonth as CalendarIcon,
    Email as EmailIcon,
    SmartToy as AIIcon,
    ExitToApp as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const features = [
        {
            icon: <MessageIcon fontSize="large" />,
            title: 'Messaging',
            description: 'Real-time chat with individuals and groups',
            path: '/messages',
            available: true,
            badge: 'Live',
        },
        {
            icon: <VideoIcon fontSize="large" />,
            title: 'Video Calls',
            description: 'Audio and video conferencing',
            path: '/video-calls',
            available: true,
            badge: 'Live',
        },
        {
            icon: <AIIcon fontSize="large" />,
            title: 'AI Assistant',
            description: 'Your intelligent productivity companion',
            path: '/ai-assistant',
            available: true,
            badge: 'Live',
        },
        {
            icon: <CalendarIcon fontSize="large" />,
            title: 'Calendar & Tasks',
            description: 'Smart scheduling and task management',
            comingSoon: 'Phase 3',
        },
        {
            icon: <EmailIcon fontSize="large" />,
            title: 'Email',
            description: 'AI-powered email management',
            comingSoon: 'Phase 4',
        },
    ];

    return (
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        AI Communication Platform
                    </Typography>
                    <Typography variant="body1" sx={{ mr: 2 }}>
                        {user?.firstName} {user?.lastName}
                    </Typography>
                    <IconButton color="inherit" onClick={handleLogout}>
                        <LogoutIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                    <Typography variant="h4" gutterBottom>
                        Welcome, {user?.firstName}!
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        You're signed in as <strong>{user?.email}</strong> ({user?.role})
                    </Typography>
                    <Typography variant="body2" color="primary" sx={{ mt: 2 }}>
                        ✅ Phase 1 Complete: Authentication & User Management
                    </Typography>
                </Paper>

                <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Platform Features
                </Typography>

                <Grid container spacing={3}>
                    {features.map((feature, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    position: 'relative',
                                    opacity: feature.comingSoon ? 0.7 : 1,
                                    cursor: feature.available ? 'pointer' : 'default',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': feature.available ? {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6,
                                    } : {},
                                }}
                                onClick={() => feature.path && navigate(feature.path)}
                            >
                                <CardContent>
                                    <Box sx={{ color: feature.available ? 'primary.main' : 'text.secondary', mb: 2 }}>
                                        {feature.icon}
                                    </Box>
                                    <Typography variant="h6" gutterBottom>
                                        {feature.title}
                                        {feature.badge && (
                                            <Typography component="span" variant="caption" sx={{ ml: 1, color: 'success.main', fontWeight: 'bold' }}>
                                                ✨ {feature.badge}
                                            </Typography>
                                        )}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {feature.description}
                                    </Typography>
                                    {feature.comingSoon && (
                                        <Typography variant="caption" color="primary" sx={{ mt: 2, display: 'block' }}>
                                            Coming in {feature.comingSoon}
                                        </Typography>
                                    )}
                                    {feature.available && (
                                        <Button
                                            size="small"
                                            sx={{ mt: 2 }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                feature.path && navigate(feature.path);
                                            }}
                                        >
                                            Open →
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Paper elevation={2} sx={{ p: 3, mt: 4, bgcolor: 'info.light' }}>
                    <Typography variant="h6" gutterBottom>
                        🚀 Development Roadmap
                    </Typography>
                    <Typography variant="body2" component="div">
                        <ul>
                            <li><strong>Phase 1 (Complete):</strong> ✅ Authentication, User Management</li>
                            <li><strong>Phase 2 (Complete):</strong> ✅ Real-time Messaging, Video Calls</li>
                            <li><strong>Phase 3 (In Progress):</strong> AI Orchestrator, Calendar, Tasks</li>
                            <li><strong>Phase 4 (Planned):</strong> Email Integration, Travel Booking</li>
                            <li><strong>Phase 5 (Planned):</strong> Voice Commands, Polish & Production</li>
                        </ul>
                    </Typography>
                </Paper>
            </Container>
        </Box>
    );
};

export default Dashboard;
