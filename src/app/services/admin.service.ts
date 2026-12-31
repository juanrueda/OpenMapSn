import { Injectable, inject } from '@angular/core';
import { Event, EventoInput } from '../models/event';
import { Subtipo } from '../models/subtipo';
import { Tipo } from '../models/tipo';
import { EventService } from './event.service';
import { TiposService } from './tipos.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly tiposService = inject(TiposService);
  private readonly eventosService = inject(EventService);

  readonly tipos = this.tiposService.tipos;
  readonly subtipos = this.tiposService.subtipos;
  readonly eventos = this.eventosService.eventos;

  crearTipo(nombre: string): Promise<Tipo> {
    return this.tiposService.crearTipo(nombre);
  }

  actualizarTipo(id: number, nombre: string): Promise<Tipo> {
    return this.tiposService.actualizarTipo(id, nombre);
  }

  async eliminarTipo(id: number): Promise<void> {
    if (!this.tiposService.getTipo(id)) {
      throw new Error('El tipo indicado no existe.');
    }
    if (this.subtipos().some((subtipo) => subtipo.tipoId === id)) {
      throw new Error('No se puede eliminar el tipo porque tiene subtipos asociados.');
    }
    if (this.eventosService.contarEventosPorTipo(id) > 0) {
      throw new Error('No se puede eliminar el tipo porque tiene eventos asociados.');
    }
    return this.tiposService.eliminarTipo(id);
  }

  crearSubtipo(tipoId: number, nombre: string): Promise<Subtipo> {
    return this.tiposService.crearSubtipo(tipoId, nombre);
  }

  actualizarSubtipo(tipoId: number, secuencial: number, nombre: string): Promise<Subtipo> {
    return this.tiposService.actualizarSubtipo(tipoId, secuencial, nombre);
  }

  async eliminarSubtipo(tipoId: number, secuencial: number): Promise<void> {
    if (!this.tiposService.getSubtipo(tipoId, secuencial)) {
      throw new Error('El subtipo indicado no existe.');
    }
    if (this.eventosService.contarEventosPorSubtipo(tipoId, secuencial) > 0) {
      throw new Error('No se puede eliminar el subtipo porque tiene eventos asociados.');
    }
    return this.tiposService.eliminarSubtipo(tipoId, secuencial);
  }

  crearEvento(input: EventoInput): Promise<Event> {
    return this.eventosService.crearEvento(input);
  }

  actualizarEvento(id: string, input: EventoInput): Promise<Event> {
    return this.eventosService.actualizarEvento(id, input);
  }

  eliminarEvento(id: string): Promise<void> {
    return this.eventosService.eliminarEvento(id);
  }
}
