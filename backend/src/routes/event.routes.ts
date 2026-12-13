import { Router } from 'express';
import { z } from 'zod';
import { EventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { authorizeAdmin } from '../middleware/authorizeAdmin';
import { validateBody } from '../middleware/validate';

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

/** Creates the /api/events router. */
export function createEventRouter(controller: EventController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', controller.list);
  // Define /search before /:id routes so Express does not treat "search" as an :id parameter.
  router.get('/search', controller.search);
  router.post('/', authorizeAdmin, validateBody(createEventSchema), controller.create);
  router.put('/:id', authorizeAdmin, validateBody(updateEventSchema), controller.update);
  router.delete('/:id', authorizeAdmin, controller.remove);

  return router;
}
