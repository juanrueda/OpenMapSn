import { TestBed } from '@angular/core/testing';
import { Event } from '../models/event';
import { EventService } from './event.service';

describe('EventService', () => {
  let service: EventService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EventService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose mock events as Event instances', () => {
    const events = service.getEvents();
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((event) => event instanceof Event)).toBe(true);
  });
});
