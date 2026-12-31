import { TestBed } from '@angular/core/testing';
import { EventoInput } from '../models/event';
import { AdminService } from './admin.service';

function buildInput(overrides: Partial<EventoInput> = {}): EventoInput {
  return {
    tipoId: 1,
    subtipoSecuencial: 1,
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date('2026-12-30T10:00:00'),
    ...overrides,
  };
}

describe('AdminService', () => {
  let service: AdminService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminService);
  });

  it('exposes the three shared collections', () => {
    expect(service.tipos()).toEqual([]);
    expect(service.subtipos()).toEqual([]);
    expect(service.eventos()).toEqual([]);
  });

  it('blocks deleting tipos and subtipos in use, then allows deletion after removing dependents', async () => {
    const tipo = await service.crearTipo('Accidente');
    const subtipo = await service.crearSubtipo(tipo.id, 'Choque');
    const evento = await service.crearEvento(buildInput());

    await expect(service.eliminarTipo(tipo.id)).rejects.toThrow('subtipos asociados');
    await expect(
      service.eliminarSubtipo(tipo.id, subtipo.secuencial),
    ).rejects.toThrow('eventos asociados');

    await service.eliminarEvento(evento.id);
    await service.eliminarSubtipo(tipo.id, subtipo.secuencial);
    await service.eliminarTipo(tipo.id);

    expect(service.eventos()).toEqual([]);
    expect(service.subtipos()).toEqual([]);
    expect(service.tipos()).toEqual([]);
  });
});
