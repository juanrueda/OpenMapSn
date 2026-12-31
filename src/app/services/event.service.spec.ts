import { TestBed } from '@angular/core/testing';
import { Event } from '../models/event';
import { EventoInput } from '../models/event';
import { EventService } from './event.service';
import { TiposService } from './tipos.service';

function buildInput(overrides: Partial<EventoInput> = {}): EventoInput {
  return {
    tipoId: 1,
    subtipoSecuencial: 1,
    descripcion: 'Choque en una esquina',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date('2026-12-30T10:00:00'),
    ...overrides,
  };
}

describe('EventService', () => {
  let service: EventService;
  let tiposService: TiposService;

  beforeEach(async () => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EventService);
    tiposService = TestBed.inject(TiposService);

    const tipo = await tiposService.crearTipo('Accidente');
    await tiposService.crearSubtipo(tipo.id, 'Choque');
  });

  it('starts empty instead of preloading mock events', () => {
    expect(service.eventos()).toEqual([]);
    expect(service.getEventos()).toEqual([]);
  });

  it('creates events and exposes them as Event instances', async () => {
    const evento = await service.crearEvento(
      buildInput({ descripcion: '  Choque leve  ', calle: '  Mitre  ' }),
    );

    expect(evento).toBeInstanceOf(Event);
    expect(evento.id).toBeTruthy();
    expect(evento.descripcion).toBe('Choque leve');
    expect(evento.calle).toBe('Mitre');
    expect(service.eventos()).toEqual([evento]);
  });

  it('allows omitting subtipo and descripcion for reported events', async () => {
    const evento = await service.crearEvento(
      buildInput({ subtipoSecuencial: undefined, descripcion: undefined }),
    );

    expect(evento.subtipoSecuencial).toBeUndefined();
    expect(evento.descripcion).toBeUndefined();
    expect(evento.tipoId).toBe(1);
  });

  it('supports entrecalles when no altura is provided', async () => {
    const evento = await service.crearEvento(
      buildInput({
        altura: undefined,
        entrecalle1: 'San Martín',
        entrecalle2: 'Urquiza',
      }),
    );

    expect(evento.altura).toBeUndefined();
    expect(evento.entrecalle1).toBe('San Martín');
    expect(evento.entrecalle2).toBe('Urquiza');
  });

  it('supports altura and entrecalles at the same time', async () => {
    const evento = await service.crearEvento(
      buildInput({
        altura: 1200,
        entrecalle1: 'Belgrano',
        entrecalle2: 'San Martín',
      }),
    );

    expect(evento.altura).toBe(1200);
    expect(evento.entrecalle1).toBe('Belgrano');
    expect(evento.entrecalle2).toBe('San Martín');
  });

  it('validates references, location and date', async () => {
    await expect(service.crearEvento(buildInput({ tipoId: 99 }))).rejects.toThrow(
      'tipo seleccionado no existe',
    );
    await expect(service.crearEvento(buildInput({ subtipoSecuencial: 99 }))).rejects.toThrow(
      'subtipo seleccionado no existe',
    );
    await expect(service.crearEvento(buildInput({ altura: 0 }))).rejects.toThrow('altura');
    await expect(
      service.crearEvento(buildInput({ altura: undefined })),
    ).rejects.toThrow('altura o ambas entrecalles');
    await expect(
      service.crearEvento(buildInput({ altura: undefined, entrecalle1: 'Mitre' })),
    ).rejects.toThrow('completarse juntas');
    await expect(
      service.crearEvento(
        buildInput({ altura: undefined, entrecalle1: 'Mitre', entrecalle2: 'mitre' }),
      ),
    ).rejects.toThrow('distintas');
    await expect(
      service.crearEvento(buildInput({ fechaHora: new Date('invalid') })),
    ).rejects.toThrow('fecha');
  });

  it('updates and deletes events keeping their id', async () => {
    const evento = await service.crearEvento(buildInput());
    const actualizado = await service.actualizarEvento(
      evento.id,
      buildInput({ descripcion: 'Actualizado', altura: 1300 }),
    );

    expect(actualizado.id).toBe(evento.id);
    expect(service.eventos()).toHaveLength(1);
    expect(service.getEvento(evento.id)?.descripcion).toBe('Actualizado');

    await service.eliminarEvento(evento.id);
    expect(service.eventos()).toEqual([]);
  });

  it('counts events by tipo and subtipo', async () => {
    await service.crearEvento(buildInput());
    await service.crearEvento(buildInput({ descripcion: 'Otro evento' }));

    expect(service.contarEventosPorTipo(1)).toBe(2);
    expect(service.contarEventosPorSubtipo(1, 1)).toBe(2);
    expect(service.contarEventosPorSubtipo(1, 2)).toBe(0);
  });
});
