import { Router } from 'express';
import { z } from 'zod';
import { BookingController } from '../controllers/booking.controller';
import { EventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { authorizeAdmin } from '../middleware/authorizeAdmin';
import { validateBody, validateQuery } from '../middleware/validate';

const createEventSchema = z.object({
  code: z.string().trim().min(1, 'Event code is required').max(40),
  name: z.string().trim().min(1, 'Event name is required').max(150),
  venue: z.string().trim().min(1, 'Venue is required').max(150),
  category: z.string().trim().min(1, 'Category is required').max(60),
  startsAt: z.string().datetime({ message: 'startsAt must be a valid ISO datetime' }),
  price: z.number().min(0, 'Price cannot be negative'),
  seatsAvailable: z.number().int('seatsAvailable must be an integer').min(0),
});

const updateEventSchema = createEventSchema.partial();

const bookTicketsSchema = z.object({
  tickets: z
    .number({ invalid_type_error: 'tickets must be a number' })
    .int('tickets must be a whole number')
    .min(1, 'tickets must be at least 1'),
});

const addSeatsSchema = z.object({
  seats: z
    .number({ invalid_type_error: 'seats must be a number' })
    .int('seats must be a whole number')
    .min(1, 'seats must be at least 1'),
});

const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val ? new Date(val) : undefined))
  .refine((d) => d === undefined || !Number.isNaN(d.getTime()), {
    message: 'Invalid date query parameter',
  });

const optionalPrice = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val !== undefined && val !== '' ? Number(val) : undefined))
  .refine((n) => n === undefined || (Number.isFinite(n) && n >= 0), {
    message: 'Price filter must be a non-negative number',
  });

const searchEventsQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  fromDate: optionalDate,
  toDate: optionalDate,
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
});

/** Creates the /api/events router. */
export function createEventRouter(
  controller: EventController,
  bookingController: BookingController,
): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', controller.list);
  // Define /search before /:id routes so Express does not treat "search" as an :id parameter.
  router.get('/search', validateQuery(searchEventsQuerySchema), controller.search);
  router.post('/', authorizeAdmin, validateBody(createEventSchema), controller.create);
  router.put('/:id', authorizeAdmin, validateBody(updateEventSchema), controller.update);
  router.delete('/:id', authorizeAdmin, controller.remove);
  router.post('/:id/book', validateBody(bookTicketsSchema), bookingController.book);
  router.post('/:id/add-seats', authorizeAdmin, validateBody(addSeatsSchema), controller.addSeats);

  return router;
}
