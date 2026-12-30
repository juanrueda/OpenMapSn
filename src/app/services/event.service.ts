import { Injectable, signal } from '@angular/core';
import { Event } from '../models/event';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly mockEvents = signal<Event[]>([
    new Event({
      id: 'evt-001',
      tipo: 'accidente',
      subtipo: 'choque',
      descripcion: 'Colisión entre dos vehículos en una intersección',
      calle: 'Mitre',
      altura: 1200,
      entrecalle1: 'Belgrano',
      entrecalle2: 'San Martín',
      fechaHora: new Date('2026-12-28T08:15:00'),
    }),
    new Event({
      id: 'evt-002',
      tipo: 'accidente',
      subtipo: 'atropello',
      descripcion: 'Peatón atropellado al cruzar la calzada',
      calle: 'Rivadavia',
      altura: 450,
      entrecalle1: 'Alsina',
      entrecalle2: 'Pellegrini',
      fechaHora: new Date('2026-12-27T19:40:00'),
    }),
    new Event({
      id: 'evt-003',
      tipo: 'accidente',
      subtipo: 'moto',
      descripcion: 'Caída de motociclista por bache en la calzada',
      calle: 'Savio',
      altura: 2300,
      fechaHora: new Date('2026-12-26T12:05:00'),
    }),
    new Event({
      id: 'evt-004',
      tipo: 'delito',
      subtipo: 'robo',
      descripcion: 'Robo a transeúnte con arma blanca',
      calle: 'San Martín',
      altura: 850,
      entrecalle1: 'Maipú',
      entrecalle2: 'Mitre',
      fechaHora: new Date('2026-12-29T22:10:00'),
    }),
    new Event({
      id: 'evt-005',
      tipo: 'delito',
      subtipo: 'hurto',
      descripcion: 'Hurto de comercio durante la madrugada',
      calle: 'Belgrano',
      altura: 1620,
      entrecalle1: 'Rivadavia',
      entrecalle2: 'Urquiza',
      fechaHora: new Date('2026-12-25T03:30:00'),
    }),
    new Event({
      id: 'evt-006',
      tipo: 'delito',
      subtipo: 'vandalismo',
      descripcion: 'Daños en parada de colectivos y mobiliario urbano',
      calle: 'Pellegrini',
      altura: 3100,
      fechaHora: new Date('2026-12-24T17:20:00'),
    }),
    new Event({
      id: 'evt-007',
      tipo: 'accidente',
      subtipo: 'choque',
      descripcion: 'Colisión por alcance en plena cuadra',
      calle: 'Mitre',
      entrecalle1: 'San Martín',
      entrecalle2: 'Urquiza',
      fechaHora: new Date('2026-12-23T09:50:00'),
    }),
    new Event({
      id: 'evt-008',
      tipo: 'delito',
      subtipo: 'arrebato',
      descripcion: 'Arrebato de teléfono celular desde una moto',
      calle: 'Urquiza',
      altura: 720,
      entrecalle1: 'Alsina',
      entrecalle2: 'Belgrano',
      fechaHora: new Date('2026-12-22T21:15:00'),
    }),
  ]);

  readonly events = this.mockEvents.asReadonly();

  getEvents(): Event[] {
    return this.mockEvents();
  }
}
