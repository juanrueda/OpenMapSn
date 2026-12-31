import { Event } from './event';
import {
  crearSubtipoKey,
  createDefaultFilters,
  filterEvents,
  getSubtipoOptions,
} from './event-filters';
import { Subtipo } from './subtipo';
import { Tipo } from './tipo';

function buildEvent(overrides: Partial<Event>): Event {
  return new Event({
    id: 'event',
    tipoId: 1,
    subtipoSecuencial: 1,
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date('2026-12-01T10:00:00'),
    ...overrides,
  });
}

const tipos = [new Tipo({ id: 1, nombre: 'Accidente' }), new Tipo({ id: 2, nombre: 'Delito' })];
const subtipos = [
  new Subtipo({ tipoId: 1, secuencial: 1, nombre: 'Choque' }),
  new Subtipo({ tipoId: 1, secuencial: 2, nombre: 'Atropello' }),
  new Subtipo({ tipoId: 2, secuencial: 1, nombre: 'Robo' }),
];

describe('event filters', () => {
  it('defaults to the last year from the reference date', () => {
    const filters = createDefaultFilters(new Date('2026-12-30T12:34:00'));

    expect(filters.tipo).toBe('todos');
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

  it('filters by tipo, subtipo and date range', () => {
    const recentAccident = buildEvent({
      id: 'recent-accident',
      tipoId: 1,
      subtipoSecuencial: 1,
      fechaHora: new Date('2026-12-01T10:00:00'),
    });
    const recentCrime = buildEvent({
      id: 'recent-crime',
      tipoId: 2,
      subtipoSecuencial: 1,
      fechaHora: new Date('2026-12-02T10:00:00'),
    });
    const oldAccident = buildEvent({
      id: 'old-accident',
      tipoId: 1,
      subtipoSecuencial: 1,
      fechaHora: new Date('2025-01-01T10:00:00'),
    });
    const events = [recentAccident, recentCrime, oldAccident];
    const defaults = createDefaultFilters(new Date('2026-12-30T12:00:00'));

    expect(filterEvents(events, defaults).map((event) => event.id)).toEqual([
      'recent-accident',
      'recent-crime',
    ]);
    expect(filterEvents(events, { ...defaults, tipo: 1 }).map((event) => event.id)).toEqual([
      'recent-accident',
    ]);
    expect(
      filterEvents(events, { ...defaults, subtipo: crearSubtipoKey(2, 1) }).map(
        (event) => event.id,
      ),
    ).toEqual(['recent-crime']);
    expect(
      filterEvents(events, {
        ...defaults,
        desde: new Date(2026, 11, 1, 0, 0, 0, 0),
        hasta: new Date(2026, 11, 1, 23, 59, 59, 999),
      }).map((event) => event.id),
    ).toEqual(['recent-accident']);
  });

  it('uses a composite key so equal secuenciales in different tipos do not collide', () => {
    const events = [
      buildEvent({ id: 'accidente-1', tipoId: 1, subtipoSecuencial: 1 }),
      buildEvent({ id: 'delito-1', tipoId: 2, subtipoSecuencial: 1 }),
    ];
    const filters = createDefaultFilters(new Date('2026-12-30T12:00:00'));

    expect(
      filterEvents(events, { ...filters, subtipo: crearSubtipoKey(1, 1) }).map(
        (event) => event.id,
      ),
    ).toEqual(['accidente-1']);
    expect(
      filterEvents(events, { ...filters, tipo: 2, subtipo: crearSubtipoKey(1, 1) }).map(
        (event) => event.id,
      ),
    ).toEqual([]);
  });

  it('builds subtipo options from the catalog filtered by tipo', () => {
    expect(getSubtipoOptions(tipos, subtipos, 1).map((option) => option.nombre)).toEqual([
      'Choque',
      'Atropello',
    ]);
    expect(getSubtipoOptions(tipos, subtipos, 1).map((option) => option.etiqueta)).toEqual([
      'Choque',
      'Atropello',
    ]);

    const allOptions = getSubtipoOptions(tipos, subtipos, 'todos');
    expect(allOptions.map((option) => option.key)).toEqual(['1:1', '1:2', '2:1']);
    expect(allOptions.map((option) => option.etiqueta)).toEqual([
      'Accidente · Choque',
      'Accidente · Atropello',
      'Delito · Robo',
    ]);
  });
});
