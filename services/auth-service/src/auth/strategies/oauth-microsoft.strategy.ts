import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-microsoft';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(Strategy, 'microsoft') {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.get<string>('MICROSOFT_CLIENT_ID'),
            clientSecret: configService.get<string>('MICROSOFT_CLIENT_SECRET'),
            callbackURL: configService.get<string>('MICROSOFT_CALLBACK_URL'),
            scope: ['user.read'],
            tenant: 'common',
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback,
    ): Promise<any> {
        // Normalize Microsoft profile to match Google format
        const normalizedProfile = {
            id: profile.id,
            emails: [{ value: profile.emails[0].value }],
            name: {
                givenName: profile.name.givenName,
                familyName: profile.name.familyName,
            },
        };
        done(null, normalizedProfile);
    }
}
