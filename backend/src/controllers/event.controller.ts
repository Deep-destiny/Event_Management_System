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

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters: EventSearchFilters = {};
      if (typeof req.query.name === 'string' && req.query.name.trim()) {
        filters.name = req.query.name;
      }
      if (typeof req.query.venue === 'string' && req.query.venue.trim()) {
        filters.venue = req.query.venue;
      }
      if (typeof req.query.category === 'string' && req.query.category.trim()) {
        filters.category = req.query.category;
      }
      if (typeof req.query.fromDate === 'string' && req.query.fromDate.trim()) {
        filters.fromDate = new Date(req.query.fromDate);
      }
      if (typeof req.query.toDate === 'string' && req.query.toDate.trim()) {
        filters.toDate = new Date(req.query.toDate);
      }
      if (typeof req.query.minPrice === 'string' && req.query.minPrice.trim() !== '') {
        filters.minPrice = Number(req.query.minPrice);
      }
      if (typeof req.query.maxPrice === 'string' && req.query.maxPrice.trim() !== '') {
        filters.maxPrice = Number(req.query.maxPrice);
      }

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
}
