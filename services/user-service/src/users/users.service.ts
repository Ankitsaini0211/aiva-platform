import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
    UpdateUserDto,
    CreateOrganizationDto,
    UpdateOrganizationDto,
} from './dto/users.dto';

@Injectable()
export class UsersService {
    constructor(private db: DatabaseService) { }

    /**
     * Get user profile by ID
     */
    async getUserProfile(userId: string) {
        const result = await this.db.query(
            `SELECT id, email, first_name, last_name, role, avatar_url, phone, 
              is_active, email_verified, last_login_at, created_at, updated_at
       FROM users WHERE id = $1`,
            [userId],
        );

        if (result.rows.length === 0) {
            throw new NotFoundException('User not found');
        }

        const user = result.rows[0];

        // Get user organizations
        const orgResult = await this.db.query(
            `SELECT uo.id, uo.role, uo.joined_at,
              o.id as org_id, o.name as org_name, o.type as org_type, o.domain
       FROM user_organizations uo
       JOIN organizations o ON uo.organization_id = o.id
       WHERE uo.user_id = $1`,
            [userId],
        );

        return {
            id: user.id,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
            role: user.role,
            avatarUrl: user.avatar_url,
            phone: user.phone,
            isActive: user.is_active,
            emailVerified: user.email_verified,
            lastLoginAt: user.last_login_at,
            createdAt: user.created_at,
            updatedAt: user.updated_at,
            organizations: orgResult.rows.map((row) => ({
                id: row.id,
                role: row.role,
                joinedAt: row.joined_at,
                organization: {
                    id: row.org_id,
                    name: row.org_name,
                    type: row.org_type,
                    domain: row.domain,
                },
            })),
        };
    }

    /**
     * Update user profile
     */
    async updateUserProfile(userId: string, updateDto: UpdateUserDto) {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (updateDto.firstName !== undefined) {
            fields.push(`first_name = $${paramCount++}`);
            values.push(updateDto.firstName);
        }
        if (updateDto.lastName !== undefined) {
            fields.push(`last_name = $${paramCount++}`);
            values.push(updateDto.lastName);
        }
        if (updateDto.phone !== undefined) {
            fields.push(`phone = $${paramCount++}`);
            values.push(updateDto.phone);
        }
        if (updateDto.avatarUrl !== undefined) {
            fields.push(`avatar_url = $${paramCount++}`);
            values.push(updateDto.avatarUrl);
        }

        if (fields.length === 0) {
            return this.getUserProfile(userId);
        }

        values.push(userId);

        const result = await this.db.query(
            `UPDATE users SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${paramCount}
       RETURNING id`,
            values,
        );

        if (result.rows.length === 0) {
            throw new NotFoundException('User not found');
        }

        return this.getUserProfile(userId);
    }

    /**
     * Get user by ID (admin only)
     */
    async getUserById(userId: string) {
        return this.getUserProfile(userId);
    }

    /**
     * List all organizations
     */
    async listOrganizations() {
        const result = await this.db.query(
            `SELECT id, name, type, domain, settings, created_at, updated_at
       FROM organizations
       ORDER BY name ASC`,
        );

        return result.rows.map((row) => ({
            id: row.id,
            name: row.name,
            type: row.type,
            domain: row.domain,
            settings: row.settings,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    /**
     * Create organization
     */
    async createOrganization(createDto: CreateOrganizationDto) {
        const result = await this.db.query(
            `INSERT INTO organizations (name, type, domain, settings)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, type, domain, settings, created_at, updated_at`,
            [
                createDto.name,
                createDto.type,
                createDto.domain || null,
                JSON.stringify(createDto.settings || {}),
            ],
        );

        const org = result.rows[0];

        return {
            id: org.id,
            name: org.name,
            type: org.type,
            domain: org.domain,
            settings: org.settings,
            createdAt: org.created_at,
            updatedAt: org.updated_at,
        };
    }

    /**
     * Update organization
     */
    async updateOrganization(orgId: string, updateDto: UpdateOrganizationDto) {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (updateDto.name !== undefined) {
            fields.push(`name = $${paramCount++}`);
            values.push(updateDto.name);
        }
        if (updateDto.type !== undefined) {
            fields.push(`type = $${paramCount++}`);
            values.push(updateDto.type);
        }
        if (updateDto.domain !== undefined) {
            fields.push(`domain = $${paramCount++}`);
            values.push(updateDto.domain);
        }
        if (updateDto.settings !== undefined) {
            fields.push(`settings = $${paramCount++}`);
            values.push(JSON.stringify(updateDto.settings));
        }

        if (fields.length === 0) {
            throw new NotFoundException('No fields to update');
        }

        values.push(orgId);

        const result = await this.db.query(
            `UPDATE organizations SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${paramCount}
       RETURNING id, name, type, domain, settings, created_at, updated_at`,
            values,
        );

        if (result.rows.length === 0) {
            throw new NotFoundException('Organization not found');
        }

        const org = result.rows[0];

        return {
            id: org.id,
            name: org.name,
            type: org.type,
            domain: org.domain,
            settings: org.settings,
            createdAt: org.created_at,
            updatedAt: org.updated_at,
        };
    }
}
