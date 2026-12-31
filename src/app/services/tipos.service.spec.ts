import { TestBed } from '@angular/core/testing';
import { TiposService } from './tipos.service';

describe('TiposService', () => {
  let service: TiposService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TiposService);
  });

  it('starts with empty tipos and subtipos', () => {
    expect(service.tipos()).toEqual([]);
    expect(service.subtipos()).toEqual([]);
  });

  it('creates tipos with autoincremental ids and unique names', async () => {
    const accidente = await service.crearTipo('  Accidente  ');
    const delito = await service.crearTipo('Delito');

    expect(accidente.id).toBe(1);
    expect(accidente.nombre).toBe('Accidente');
    expect(delito.id).toBe(2);
    await expect(service.crearTipo('accidente')).rejects.toThrow('Ya existe un tipo');
    await expect(service.crearTipo('   ')).rejects.toThrow('obligatorio');
  });

  it('assigns a non-reused secuencial per tipo', async () => {
    const accidente = await service.crearTipo('Accidente');
    const delito = await service.crearTipo('Delito');

    const primero = await service.crearSubtipo(accidente.id, 'Choque');
    const segundo = await service.crearSubtipo(accidente.id, 'Atropello');
    const primeroDelito = await service.crearSubtipo(delito.id, 'Robo');

    expect(primero.secuencial).toBe(1);
    expect(segundo.secuencial).toBe(2);
    expect(primeroDelito.secuencial).toBe(1);

    await service.eliminarSubtipo(accidente.id, segundo.secuencial);
    const tercero = await service.crearSubtipo(accidente.id, 'Vuelco');
    expect(tercero.secuencial).toBe(3);
  });

  it('validates unique subtipo names within each tipo', async () => {
    const accidente = await service.crearTipo('Accidente');
    const delito = await service.crearTipo('Delito');
    await service.crearSubtipo(accidente.id, 'Choque');

    await expect(service.crearSubtipo(accidente.id, 'choque')).rejects.toThrow(
      'Ya existe un subtipo',
    );
    await expect(service.crearSubtipo(delito.id, 'Choque')).resolves.toBeTruthy();
  });

  it('updates names and keeps ids and secuenciales immutable', async () => {
    const tipo = await service.crearTipo('Accidente');
    const subtipo = await service.crearSubtipo(tipo.id, 'Choque');

    const tipoActualizado = await service.actualizarTipo(tipo.id, 'Siniestro');
    const subtipoActualizado = await service.actualizarSubtipo(
      tipo.id,
      subtipo.secuencial,
      'Colisión',
    );

    expect(tipoActualizado).toMatchObject({ id: 1, nombre: 'Siniestro' });
    expect(subtipoActualizado).toMatchObject({
      tipoId: 1,
      secuencial: 1,
      nombre: 'Colisión',
    });
  });

  it('blocks deleting a tipo that still has subtipos', async () => {
    const tipo = await service.crearTipo('Accidente');
    await service.crearSubtipo(tipo.id, 'Choque');

    await expect(service.eliminarTipo(tipo.id)).rejects.toThrow('subtipos asociados');
    expect(service.tipos()).toHaveLength(1);
  });
});
