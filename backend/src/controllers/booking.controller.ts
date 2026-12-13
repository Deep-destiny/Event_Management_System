import { NextFunction, Request, Response } from 'express';
import { BookingService } from '../services/booking.service';

/** HTTP controller for booking endpoints. */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const booking = await this.bookingService.bookTickets(
        req.user!.id,
        String(req.params.id),
        req.body.tickets,
      );
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  };

  myBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookings = await this.bookingService.getUserBookings(req.user!.id);
      res.status(200).json(bookings);
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cancelled = await this.bookingService.cancelBooking(
        req.user!.id,
        String(req.params.id),
      );
      res.status(200).json(cancelled);
    } catch (err) {
      next(err);
    }
  };
}
