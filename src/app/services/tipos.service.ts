import { Injectable, signal } from '@angular/core';
import { Subtipo } from '../models/subtipo';
import { Tipo } from '../models/tipo';

@Injectable({ providedIn: 'root' })
export class TiposService {
  private readonly tiposState = signal<Tipo[]>([]);
  private readonly subtiposState = signal<Subtipo[]>([]);
  private nextTipoId = 1;
  private readonly nextSecuencialPorTipo = new Map<number, number>();

  readonly tipos = this.tiposState.asReadonly();
  readonly subtipos = this.subtiposState.asReadonly();

  async crearTipo(nombre: string): Promise<Tipo> {
    const nombreLimpio = this.validarNombre(nombre, 'tipo');
    this.validarTipoUnico(nombreLimpio);

    const tipo = new Tipo({ id: this.nextTipoId++, nombre: nombreLimpio });
    this.tiposState.update((tipos) => [...tipos, tipo]);
    return tipo;
  }

  async actualizarTipo(id: number, nombre: string): Promise<Tipo> {
    const actual = this.getTipo(id);
    if (!actual) {
      throw new Error('El tipo indicado no existe.');
    }

    const nombreLimpio = this.validarNombre(nombre, 'tipo');
    this.validarTipoUnico(nombreLimpio, id);

    const actualizado = new Tipo({ id, nombre: nombreLimpio });
    this.tiposState.update((tipos) =>
      tipos.map((tipo) => (tipo.id === id ? actualizado : tipo)),
    );
    return actualizado;
  }

  async eliminarTipo(id: number): Promise<void> {
    const tipo = this.getTipo(id);
    if (!tipo) {
      throw new Error('El tipo indicado no existe.');
    }

    if (this.subtiposState().some((subtipo) => subtipo.tipoId === id)) {
      throw new Error('No se puede eliminar el tipo porque tiene subtipos asociados.');
    }

    this.tiposState.update((tipos) => tipos.filter((item) => item.id !== id));
    this.nextSecuencialPorTipo.delete(id);
  }

  async crearSubtipo(tipoId: number, nombre: string): Promise<Subtipo> {
    if (!this.getTipo(tipoId)) {
      throw new Error('El tipo indicado no existe.');
    }

    const nombreLimpio = this.validarNombre(nombre, 'subtipo');
    this.validarSubtipoUnico(tipoId, nombreLimpio);

    const secuencial = (this.nextSecuencialPorTipo.get(tipoId) ?? 0) + 1;
    this.nextSecuencialPorTipo.set(tipoId, secuencial);

    const subtipo = new Subtipo({ tipoId, secuencial, nombre: nombreLimpio });
    this.subtiposState.update((subtipos) => [...subtipos, subtipo]);
    return subtipo;
  }

  async actualizarSubtipo(
    tipoId: number,
    secuencial: number,
    nombre: string,
  ): Promise<Subtipo> {
    const actual = this.getSubtipo(tipoId, secuencial);
    if (!actual) {
      throw new Error('El subtipo indicado no existe.');
    }

    const nombreLimpio = this.validarNombre(nombre, 'subtipo');
    this.validarSubtipoUnico(tipoId, nombreLimpio, secuencial);

    const actualizado = new Subtipo({ tipoId, secuencial, nombre: nombreLimpio });
    this.subtiposState.update((subtipos) =>
      subtipos.map((subtipo) =>
        subtipo.tipoId === tipoId && subtipo.secuencial === secuencial
          ? actualizado
          : subtipo,
      ),
    );
    return actualizado;
  }

  async eliminarSubtipo(tipoId: number, secuencial: number): Promise<void> {
    if (!this.getSubtipo(tipoId, secuencial)) {
      throw new Error('El subtipo indicado no existe.');
    }

    this.subtiposState.update((subtipos) =>
      subtipos.filter(
        (subtipo) => !(subtipo.tipoId === tipoId && subtipo.secuencial === secuencial),
      ),
    );
  }

  getTipo(id: number): Tipo | undefined {
    return this.tiposState().find((tipo) => tipo.id === id);
  }

  getSubtipo(tipoId: number, secuencial: number): Subtipo | undefined {
    return this.subtiposState().find(
      (subtipo) => subtipo.tipoId === tipoId && subtipo.secuencial === secuencial,
    );
  }

  private validarNombre(nombre: string, entidad: 'tipo' | 'subtipo'): string {
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      throw new Error(`El nombre del ${entidad} es obligatorio.`);
    }
    if (nombreLimpio.length > 60) {
      throw new Error(`El nombre del ${entidad} no puede superar los 60 caracteres.`);
    }
    return nombreLimpio;
  }

  private validarTipoUnico(nombre: string, idExcluido?: number): void {
    const existe = this.tiposState().some(
      (tipo) =>
        tipo.id !== idExcluido &&
        tipo.nombre.toLocaleLowerCase('es') === nombre.toLocaleLowerCase('es'),
    );
    if (existe) {
      throw new Error(`Ya existe un tipo llamado "${nombre}".`);
    }
  }

  private validarSubtipoUnico(
    tipoId: number,
    nombre: string,
    secuencialExcluido?: number,
  ): void {
    const existe = this.subtiposState().some(
      (subtipo) =>
        subtipo.tipoId === tipoId &&
        subtipo.secuencial !== secuencialExcluido &&
        subtipo.nombre.toLocaleLowerCase('es') === nombre.toLocaleLowerCase('es'),
    );
    if (existe) {
      throw new Error(`Ya existe un subtipo llamado "${nombre}" en este tipo.`);
    }
  }
}
