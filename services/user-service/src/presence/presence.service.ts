import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from '../database/database.service';

export interface UserPresence {
    userId: string;
    status: 'online' | 'offline';
    lastSeen: Date;
}

@Injectable()
export class PresenceService {
    private pool: Pool;

    constructor(private databaseService: DatabaseService) {
        this.pool = this.databaseService.getPool();
    }

    async setUserOnline(userId: string, socketId: string): Promise<void> {
        await this.pool.query(
            `INSERT INTO user_presence (user_id, status, socket_id, last_seen)
       VALUES ($1, 'online', $2, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET status = 'online', socket_id = $2, last_seen = NOW()`,
            [userId, socketId]
        );
    }

    async setUserOffline(userId: string): Promise<void> {
        await this.pool.query(
            `UPDATE user_presence
       SET status = 'offline', socket_id = NULL, last_seen = NOW()
       WHERE user_id = $1`,
            [userId]
        );
    }

    async getUserPresence(userId: string): Promise<UserPresence | null> {
        const result = await this.pool.query(
            'SELECT user_id, status, last_seen FROM user_presence WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return {
            userId: row.user_id,
            status: row.status,
            lastSeen: row.last_seen,
        };
    }

    async getMultipleUserPresence(userIds: string[]): Promise<UserPresence[]> {
        const result = await this.pool.query(
            'SELECT user_id, status, last_seen FROM user_presence WHERE user_id = ANY($1)',
            [userIds]
        );

        return result.rows.map(row => ({
            userId: row.user_id,
            status: row.status,
            lastSeen: row.last_seen,
        }));
    }
}
