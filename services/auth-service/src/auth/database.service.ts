import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

/**
 * Database service for PostgreSQL connections
 */
@Injectable()
export class DatabaseService {
    private pool: Pool;

    constructor(private configService: ConfigService) {
        this.pool = new Pool({
            connectionString: this.configService.get<string>('DATABASE_URL'),
        });

        this.pool.on('error', (err) => {
            console.error('Unexpected error on idle client', err);
        });
    }

    /**
     * Execute a query
     */
    async query(text: string, params?: any[]) {
        const start = Date.now();
        const result = await this.pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text, duration, rows: result.rowCount });
        return result;
    }

    /**
     * Get a client from the pool
     */
    async getClient() {
        return await this.pool.connect();
    }

    /**
     * Close the pool
     */
    async close() {
        await this.pool.end();
    }
}
