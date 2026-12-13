import { NextFunction, Request, Response } from 'express';
import { EventSearchFilters } from '../repositories/event.repository';
import { EventService } from '../services/event.service';

/** HTTP controller for event endpoints. */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.eventService.createEvent({
        ...req.body,
        startsAt: new Date(req.body.startsAt),
      });
      res.status(201).json(event);
    } catch (err) {
      next(err);
    }
  };

  list = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventService.listUpcomingEvents();
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  };

  search = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = (res.locals.query ?? {}) as EventSearchFilters;
      const events = await this.eventService.searchUpcomingEvents(filters);
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = { ...req.body };
      if (payload.startsAt !== undefined) {
        payload.startsAt = new Date(payload.startsAt);
      }
      const updated = await this.eventService.updateEvent(String(req.params.id), payload);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.status(200).json({ message: 'Event deleted' });
    } catch (err) {
      next(err);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await this.eventService.addSeats(String(req.params.id), req.body.seats);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  };
}
