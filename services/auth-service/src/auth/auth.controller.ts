import {
    Controller,
    Post,
    Body,
    Get,
    UseGuards,
    Req,
    Res,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    /**
     * Register a new user
     */
    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return await this.authService.register(registerDto);
    }

    /**
     * Login user
     */
    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return await this.authService.login(loginDto);
    }

    /**
     * Refresh access token
     */
    @Post('refresh')
    async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
        return await this.authService.refreshToken(refreshTokenDto.refreshToken);
    }

    /**
     * Initiate Google OAuth
     */
    @Get('oauth/google')
    @UseGuards(AuthGuard('google'))
    async googleAuth() {
        // Redirect to Google
    }

    /**
     * Google OAuth callback
     */
    @Get('oauth/google/callback')
    @UseGuards(AuthGuard('google'))
    async googleAuthCallback(@Req() req, @Res() res: Response) {
        const result = await this.authService.oauthLogin('google', req.user);

        // Redirect to frontend with tokens
        const redirectUrl = `http://localhost:5173/auth/callback?access_token=${result.accessToken}&refresh_token=${result.refreshToken}`;
        res.redirect(redirectUrl);
    }

    /**
     * Initiate Microsoft OAuth
     */
    @Get('oauth/microsoft')
    @UseGuards(AuthGuard('microsoft'))
    async microsoftAuth() {
        // Redirect to Microsoft
    }

    /**
     * Microsoft OAuth callback
     */
    @Get('oauth/microsoft/callback')
    @UseGuards(AuthGuard('microsoft'))
    async microsoftAuthCallback(@Req() req, @Res() res: Response) {
        const result = await this.authService.oauthLogin('microsoft', req.user);

        // Redirect to frontend with tokens
        const redirectUrl = `http://localhost:5173/auth/callback?access_token=${result.accessToken}&refresh_token=${result.refreshToken}`;
        res.redirect(redirectUrl);
    }

    /**
     * Get current user (protected route example)
     */
    @Get('me')
    @UseGuards(AuthGuard('jwt'))
    async getProfile(@Req() req) {
        return req.user;
    }
}
