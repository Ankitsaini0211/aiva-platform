import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    accessToken: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

// Pre-defined database users
const DB_USERS = [
    {
        id: '59eef989-3dca-4e08-9ed0-b600fb824601',
        email: 'ankit@example.com',
        firstName: 'Ankit',
        lastName: 'Sharma',
        role: 'student',
    },
    {
        id: 'a1b2c3d4-e5f6-4789-0123-456789abcdef',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        role: 'student',
    },
];

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load tokens from localStorage
        const storedAccessToken = localStorage.getItem('accessToken');
        const storedUser = localStorage.getItem('user');

        if (storedAccessToken && storedUser) {
            setAccessToken(storedAccessToken);
            setUser(JSON.parse(storedUser));
        }

        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        try {
            // Find user in predefined database users
            const foundUser = DB_USERS.find((u) => u.email === email);

            if (!foundUser) {
                throw new Error('Invalid email or password');
            }

            const userData = {
                id: foundUser.id,
                email: foundUser.email,
                firstName: foundUser.firstName,
                lastName: foundUser.lastName,
                role: foundUser.role,
            };

            const token = `mock-token-${Date.now()}`;
            const refreshToken = `mock-refresh-${Date.now()}`;

            setUser(userData);
            setAccessToken(token);

            localStorage.setItem('accessToken', token);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const register = async (email: string, password: string, firstName: string, lastName: string) => {
        // For demo, just log in as the first user
        await login('ankit@example.com', password);
    };

    const logout = () => {
        setUser(null);
        setAccessToken(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, accessToken, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};
