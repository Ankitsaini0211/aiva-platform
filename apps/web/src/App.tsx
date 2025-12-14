import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { MessagingProvider } from './contexts/MessagingContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { MessagesPage } from './pages/MessagesPage';
import { VideoCallsPage } from './pages/VideoCallsPage';
import { AIAssistantPage } from './pages/AIAssistantPage';

function App() {
    return (
        <AuthProvider>
            <MessagingProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/messages"
                        element={
                            <ProtectedRoute>
                                <MessagesPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/video-calls"
                        element={
                            <ProtectedRoute>
                                <VideoCallsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/ai-assistant"
                        element={
                            <ProtectedRoute>
                                <AIAssistantPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </MessagingProvider>
        </AuthProvider>
    );
}

export default App;
