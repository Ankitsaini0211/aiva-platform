import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { BookingService } from '../booking/booking.service';
import { DatabaseModule } from '../database/database.module';

@Module({
    imports: [DatabaseModule],
    providers: [EmailService, BookingService],
    exports: [EmailService, BookingService],
})
export class EmailModule { }
