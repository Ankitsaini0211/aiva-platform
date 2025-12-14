/**
 * Authentication-related type definitions
 */

export enum OAuthProvider {
    GOOGLE = 'google',
    MICROSOFT = 'microsoft',
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface RegisterDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
}

export interface AuthResponse {
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: string;
    };
    accessToken: string;
    refreshToken: string;
}

export interface RefreshTokenDto {
    refreshToken: string;
}

export interface TokenPayload {
    sub: string; // user id
    email: string;
    role: string;
    iat?: number;
    exp?: number;
}

export interface OAuthCallbackDto {
    code: string;
    state?: string;
}

export interface OAuthAccount {
    id: string;
    userId: string;
    provider: OAuthProvider;
    providerUserId: string;
    profileData: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}
