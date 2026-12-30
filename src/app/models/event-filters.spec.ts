import { Event } from './event';
import { createDefaultFilters, filterEvents, getSubtypes } from './event-filters';

function buildEvent(overrides: Partial<Event>): Event {
  return new Event({
    id: 'event',
    tipo: 'accidente',
    subtipo: 'choque',
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date('2026-12-01T10:00:00'),
    ...overrides,
  });
}

describe('event filters', () => {
  it('defaults to the last year from the reference date', () => {
    const filters = createDefaultFilters(new Date('2026-12-30T12:34:00'));

    expect(filters.categoria).toBe('todos');
    expect(filters.subtipo).toBe('todos');
    expect(filters.desde.getFullYear()).toBe(2025);
    expect(filters.desde.getMonth()).toBe(11);
    expect(filters.desde.getDate()).toBe(30);
    expect(filters.desde.getHours()).toBe(0);
    expect(filters.desde.getMinutes()).toBe(0);
    expect(filters.hasta.getFullYear()).toBe(2026);
    expect(filters.hasta.getMonth()).toBe(11);
    expect(filters.hasta.getDate()).toBe(30);
    expect(filters.hasta.getHours()).toBe(23);
    expect(filters.hasta.getMinutes()).toBe(59);
  });

  it('filters by category, subtype and date range', () => {
    const recentAccident = buildEvent({
      id: 'recent-accident',
      tipo: 'accidente',
      subtipo: 'choque',
      fechaHora: new Date('2026-12-01T10:00:00'),
    });
    const recentCrime = buildEvent({
      id: 'recent-crime',
      tipo: 'delito',
      subtipo: 'robo',
      fechaHora: new Date('2026-12-02T10:00:00'),
    });
    const oldAccident = buildEvent({
      id: 'old-accident',
      tipo: 'accidente',
      subtipo: 'choque',
      fechaHora: new Date('2025-01-01T10:00:00'),
    });
    const events = [recentAccident, recentCrime, oldAccident];
    const defaults = createDefaultFilters(new Date('2026-12-30T12:00:00'));

    expect(filterEvents(events, defaults).map((event) => event.id)).toEqual([
      'recent-accident',
      'recent-crime',
    ]);
    expect(filterEvents(events, { ...defaults, categoria: 'accidente' }).map((event) => event.id)).toEqual([
      'recent-accident',
    ]);
    expect(filterEvents(events, { ...defaults, subtipo: 'robo' }).map((event) => event.id)).toEqual([
      'recent-crime',
    ]);
    expect(
      filterEvents(events, {
        ...defaults,
        desde: new Date(2026, 11, 1, 0, 0, 0, 0),
        hasta: new Date(2026, 11, 1, 23, 59, 59, 999),
      }).map((event) => event.id),
    ).toEqual(['recent-accident']);
  });

  it('returns sorted subtypes for a category', () => {
    const events = [
      buildEvent({ id: '1', tipo: 'accidente', subtipo: 'choque' }),
      buildEvent({ id: '2', tipo: 'accidente', subtipo: 'atropello' }),
      buildEvent({ id: '3', tipo: 'delito', subtipo: 'robo' }),
    ];

    expect(getSubtypes(events, 'accidente')).toEqual(['atropello', 'choque']);
    expect(getSubtypes(events, 'delito')).toEqual(['robo']);
    expect(getSubtypes(events, 'todos')).toEqual(['atropello', 'choque', 'robo']);
  });
});
