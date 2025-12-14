import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from '../database/database.service';

// TODO: Integrate with travel booking APIs (Amadeus, Skyscanner, etc.)
// TODO: Add API keys for flight/train/bus booking services

@Injectable()
export class BookingService {
    private pool: Pool;

    constructor(private databaseService: DatabaseService) {
        this.pool = this.databaseService.getPool();
    }

    /**
     * Search for flights
     * TODO: Implement with actual flight API
     */
    async searchFlights(origin: string, destination: string, date: Date): Promise<any[]> {
        console.log('[Booking] Searching flights:', origin, '->', destination);

        return [
            {
                airline: 'Demo Airlines',
                flightNumber: 'DA123',
                origin,
                destination,
                departureTime: date,
                price: 299,
                currency: 'USD',
            }
        ];
    }

    /**
     * Create booking
     */
    async createBooking(userId: string, bookingData: any): Promise<any> {
        const result = await this.pool.query(
            `INSERT INTO bookings (user_id, booking_type, booking_details, origin, destination, departure_date, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed')
       RETURNING id`,
            [
                userId,
                bookingData.type,
                JSON.stringify(bookingData.details),
                bookingData.origin,
                bookingData.destination,
                bookingData.departureDate,
                bookingData.amount,
            ]
        );

        return { id: result.rows[0].id, confirmationNumber: `DEMO-${result.rows[0].id}` };
    }

    /**
     * Get user bookings
     */
    async getUserBookings(userId: string): Promise<any[]> {
        const result = await this.pool.query(
            'SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );

        return result.rows;
    }
}
