import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    SafeAreaView,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';

const DashboardScreen = ({ navigation }: any) => {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigation.navigate('Login');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>AI Platform</Text>
                <TouchableOpacity onPress={handleLogout}>
                    <Text style={styles.logoutButton}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.welcomeCard}>
                    <Text style={styles.welcomeText}>Welcome, {user?.firstName}!</Text>
                    <Text style={styles.emailText}>{user?.email}</Text>
                    <Text style={styles.roleText}>Role: {user?.role}</Text>
                </View>

                <View style={styles.statusCard}>
                    <Text style={styles.statusTitle}>✅ Phase 1 Complete</Text>
                    <Text style={styles.statusText}>Authentication & User Management</Text>
                </View>

                <Text style={styles.sectionTitle}>Platform Features</Text>

                {[
                    { title: 'Messaging', phase: 'Phase 2' },
                    { title: 'Video Calls', phase: 'Phase 2' },
                    { title: 'AI Assistant', phase: 'Phase 3' },
                    { title: 'Calendar & Tasks', phase: 'Phase 3' },
                    { title: 'Email', phase: 'Phase 4' },
                ].map((feature, index) => (
                    <View key={index} style={styles.featureCard}>
                        <Text style={styles.featureTitle}>{feature.title}</Text>
                        <Text style={styles.featurePhase}>Coming in {feature.phase}</Text>
                    </View>
                ))}

                <View style={styles.roadmapCard}>
                    <Text style={styles.roadmapTitle}>🚀 Development Roadmap</Text>
                    <Text style={styles.roadmapText}>
                        • Phase 1 (Complete): Authentication, User Management{'\n'}
                        • Phase 2 (Next): Real-time Messaging, Video Calls{'\n'}
                        • Phase 3: AI Orchestrator, Calendar, Tasks{'\n'}
                        • Phase 4: Email Integration, Travel Booking{'\n'}
                        • Phase 5: Voice Commands, Polish & Production
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1976d2',
        padding: 15,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    logoutButton: {
        color: '#fff',
        fontSize: 16,
    },
    content: {
        flex: 1,
        padding: 15,
    },
    welcomeCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 8,
        marginBottom: 15,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    emailText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 5,
    },
    roleText: {
        fontSize: 14,
        color: '#999',
    },
    statusCard: {
        backgroundColor: '#e3f2fd',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
    },
    statusTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1976d2',
        marginBottom: 5,
    },
    statusText: {
        fontSize: 14,
        color: '#666',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    featureCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    featureTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    featurePhase: {
        fontSize: 12,
        color: '#1976d2',
    },
    roadmapCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginTop: 10,
        marginBottom: 20,
    },
    roadmapTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    roadmapText: {
        fontSize: 14,
        lineHeight: 22,
        color: '#666',
    },
});

export default DashboardScreen;
