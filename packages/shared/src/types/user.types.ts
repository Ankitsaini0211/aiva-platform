/**
 * User-related type definitions
 */

export enum UserRole {
    STUDENT = 'student',
    FACULTY = 'faculty',
    EMPLOYEE = 'employee',
    ADMIN = 'admin',
}

export enum OrganizationType {
    UNIVERSITY = 'university',
    COLLEGE = 'college',
    SCHOOL = 'school',
    COMPANY = 'company',
    OTHER = 'other',
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    avatarUrl?: string;
    phone?: string;
    isActive: boolean;
    emailVerified: boolean;
    lastLoginAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Organization {
    id: string;
    name: string;
    type: OrganizationType;
    domain?: string;
    settings: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

export interface UserOrganization {
    id: string;
    userId: string;
    organizationId: string;
    role: string;
    joinedAt: string;
    organization?: Organization;
}

export interface UserProfile extends User {
    organizations?: UserOrganization[];
}

export interface CreateUserDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    phone?: string;
}

export interface UpdateUserDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatarUrl?: string;
}

export interface CreateOrganizationDto {
    name: string;
    type: OrganizationType;
    domain?: string;
    settings?: Record<string, any>;
}

export interface UpdateOrganizationDto {
    name?: string;
    type?: OrganizationType;
    domain?: string;
    settings?: Record<string, any>;
}
