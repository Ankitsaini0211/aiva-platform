import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from './database.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
    constructor(
        private jwtService: JwtService,
        private configService: ConfigService,
        private db: DatabaseService,
    ) { }

    /**
     * Register a new user
     */
    async register(registerDto: RegisterDto) {
        const { email, password, firstName, lastName, role, phone } = registerDto;

        // Check if user already exists
        const existingUser = await this.db.query(
            'SELECT id FROM users WHERE email = $1',
            [email],
        );

        if (existingUser.rows.length > 0) {
            throw new UnauthorizedException('User with this email already exists');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const result = await this.db.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, role, created_at`,
            [email, passwordHash, firstName, lastName, role || 'student', phone],
        );

        const user = result.rows[0];

        // Generate tokens
        const tokens = await this.generateTokens(user);

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
            },
            ...tokens,
        };
    }

    /**
     * Login user
     */
    async login(loginDto: LoginDto) {
        const { email, password } = loginDto;

        // Find user
        const result = await this.db.query(
            `SELECT id, email, password_hash, first_name, last_name, role, is_active
       FROM users WHERE email = $1`,
            [email],
        );

        if (result.rows.length === 0) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const user = result.rows[0];

        if (!user.is_active) {
            throw new UnauthorizedException('Account is inactive');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Update last login
        await this.db.query(
            'UPDATE users SET last_login_at = NOW() WHERE id = $1',
            [user.id],
        );

        // Generate tokens
        const tokens = await this.generateTokens(user);

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
            },
            ...tokens,
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string) {
        // Verify refresh token exists and is not revoked
        const result = await this.db.query(
            `SELECT user_id FROM refresh_tokens
       WHERE token = $1 AND expires_at > NOW() AND revoked_at IS NULL`,
            [refreshToken],
        );

        if (result.rows.length === 0) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const userId = result.rows[0].user_id;

        // Get user
        const userResult = await this.db.query(
            'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1',
            [userId],
        );

        const user = userResult.rows[0];

        // Revoke old refresh token
        await this.db.query(
            'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token = $1',
            [refreshToken],
        );

        // Generate new tokens
        const tokens = await this.generateTokens(user);

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
            },
            ...tokens,
        };
    }

    /**
     * Handle OAuth login
     */
    async oauthLogin(provider: string, profile: any) {
        const email = profile.emails[0].value;
        const providerId = profile.id;

        // Check if OAuth account exists
        const oauthResult = await this.db.query(
            `SELECT user_id FROM oauth_accounts
       WHERE provider = $1 AND provider_user_id = $2`,
            [provider, providerId],
        );

        let userId: string;

        if (oauthResult.rows.length > 0) {
            // Existing OAuth account
            userId = oauthResult.rows[0].user_id;
        } else {
            // Check if user exists with this email
            const userResult = await this.db.query(
                'SELECT id FROM users WHERE email = $1',
                [email],
            );

            if (userResult.rows.length > 0) {
                // Link existing user
                userId = userResult.rows[0].id;
            } else {
                // Create new user
                const newUserResult = await this.db.query(
                    `INSERT INTO users (email, first_name, last_name, email_verified)
           VALUES ($1, $2, $3, true)
           RETURNING id`,
                    [email, profile.name.givenName, profile.name.familyName],
                );
                userId = newUserResult.rows[0].id;
            }

            // Create OAuth account link
            await this.db.query(
                `INSERT INTO oauth_accounts (user_id, provider, provider_user_id, profile_data)
         VALUES ($1, $2, $3, $4)`,
                [userId, provider, providerId, JSON.stringify(profile)],
            );
        }

        // Get full user
        const userResult = await this.db.query(
            'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1',
            [userId],
        );

        const user = userResult.rows[0];

        // Update last login
        await this.db.query(
            'UPDATE users SET last_login_at = NOW() WHERE id = $1',
            [userId],
        );

        // Generate tokens
        const tokens = await this.generateTokens(user);

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
            },
            ...tokens,
        };
    }

    /**
     * Validate user by JWT payload
     */
    async validateUser(payload: any) {
        const result = await this.db.query(
            'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1 AND is_active = true',
            [payload.sub],
        );

        if (result.rows.length === 0) {
            return null;
        }

        const user = result.rows[0];
        return {
            id: user.id,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
            role: user.role,
        };
    }

    /**
     * Generate access and refresh tokens
     */
    private async generateTokens(user: any) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        // Generate access token
        const accessToken = this.jwtService.sign(payload);

        // Generate refresh token
        const refreshToken = uuidv4();
        const refreshExpiration = this.configService.get<string>(
            'JWT_REFRESH_EXPIRATION',
            '7d',
        );

        // Calculate expiration time
        const expiresAt = new Date();
        const days = parseInt(refreshExpiration.replace('d', ''));
        expiresAt.setDate(expiresAt.getDate() + days);

        // Store refresh token
        await this.db.query(
            `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
            [user.id, refreshToken, expiresAt],
        );

        return {
            accessToken,
            refreshToken,
        };
    }
}
