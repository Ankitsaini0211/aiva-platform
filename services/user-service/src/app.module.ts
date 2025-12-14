import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { MessagingModule } from './messaging/messaging.module';
// import { PresenceModule } from './presence/presence.module'; // Disabled - causes crashes
import { WebrtcModule } from './webrtc/webrtc.module';
import { FilesModule } from './files/files.module';
import { AiModule } from './ai/ai.module';
import { EmailModule } from './email/email.module';
import { BookingModule } from './booking/booking.module';
import { VoiceModule } from './voice/voice.module';
import { HealthController } from './health.controller';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        DatabaseModule,
        UsersModule,
        MessagingModule,
        // PresenceModule, // Disabled
        WebrtcModule,
        FilesModule,
        AiModule,
        EmailModule,
        BookingModule,
        VoiceModule,
    ],
    controllers: [HealthController],
})
export class AppModule { }
