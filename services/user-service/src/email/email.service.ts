import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from '../database/database.service';

// TODO: Install @google/auth-library for Gmail OAuth
// TODO: Install nodemailer for email sending
// TODO: Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to env

@Injectable()
export class EmailService {
    private pool: Pool;

    constructor(private databaseService: DatabaseService) {
        this.pool = this.databaseService.getPool();
    }

    /**
     * Send internal email
     * TODO: Implement with actual email delivery
     */
    async sendInternalEmail(senderId: string, data: any): Promise<any> {
        console.log('[Email] Sending internal email from:', senderId);

        const result = await this.pool.query(
            `INSERT INTO emails (sender_id, recipients, subject, body, sent_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id`,
            [senderId, JSON.stringify(data.recipients), data.subject, data.body]
        );

        return { id: result.rows[0].id, status: 'sent' };
    }

    /**
     * Connect Gmail account via OAuth
     * TODO: Implement Google OAuth flow
     */
    async connectGmail(userId: string, authCode: string): Promise<any> {
        console.log('[Email] Connecting Gmail for user:', userId);

        // Placeholder: Store OAuth tokens
        await this.pool.query(
            `INSERT INTO gmail_oauth_tokens (user_id, access_token, refresh_token)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET access_token = $2, refresh_token = $3`,
            [userId, 'placeholder_access_token', 'placeholder_refresh_token']
        );

        return { connected: true };
    }

    /**
     * Get user's emails
     */
    async getUserEmails(userId: string, limit = 50): Promise<any[]> {
        const result = await this.pool.query(
            `SELECT * FROM emails
       WHERE sender_id = $1 OR recipients @> $2
       ORDER BY created_at DESC
       LIMIT $3`,
            [userId, JSON.stringify([userId]), limit]
        );

        return result.rows;
    }
}
