import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';

/** Creates the /api/bookings router. */
export function createBookingRouter(controller: BookingController): Router {
  const router = Router();
  router.use(authenticate);
  router.get('/me', controller.myBookings);
  router.post('/:id/cancel', controller.cancel);
  return router;
}
