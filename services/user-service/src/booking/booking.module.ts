import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { DatabaseModule } from '../database/database.module';

@Module({
    imports: [DatabaseModule],
    providers: [BookingService],
    exports: [BookingService],
})
export class BookingModule { }
