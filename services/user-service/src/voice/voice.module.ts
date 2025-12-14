import { Module } from '@nestjs/common';
import { VoiceService } from './voice.service';
import { DatabaseModule } from '../database/database.module';

@Module({
    imports: [DatabaseModule],
    providers: [VoiceService],
    exports: [VoiceService],
})
export class VoiceModule { }
