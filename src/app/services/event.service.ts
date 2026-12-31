import { Injectable, inject, signal } from '@angular/core';
import { Event, EventoInput } from '../models/event';
import { TiposService } from './tipos.service';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly tiposService = inject(TiposService);
  private readonly eventosState = signal<Event[]>([]);
  private nextEventoId = 1;

  readonly eventos = this.eventosState.asReadonly();

  async crearEvento(input: EventoInput): Promise<Event> {
    const datos = this.validarEvento(input);
    const evento = new Event({ id: `evento-${this.nextEventoId++}`, ...datos });
    this.eventosState.update((eventos) => [...eventos, evento]);
    return evento;
  }

  async actualizarEvento(id: string, input: EventoInput): Promise<Event> {
    if (!this.getEvento(id)) {
      throw new Error('El evento indicado no existe.');
    }

    const datos = this.validarEvento(input);
    const actualizado = new Event({ id, ...datos });
    this.eventosState.update((eventos) =>
      eventos.map((evento) => (evento.id === id ? actualizado : evento)),
    );
    return actualizado;
  }

  async eliminarEvento(id: string): Promise<void> {
    if (!this.getEvento(id)) {
      throw new Error('El evento indicado no existe.');
    }

    this.eventosState.update((eventos) => eventos.filter((evento) => evento.id !== id));
  }

  getEventos(): Event[] {
    return this.eventosState();
  }

  getEvento(id: string): Event | undefined {
    return this.eventosState().find((evento) => evento.id === id);
  }

  contarEventosPorTipo(tipoId: number): number {
    return this.eventosState().filter((evento) => evento.tipoId === tipoId).length;
  }

  contarEventosPorSubtipo(tipoId: number, secuencial: number): number {
    return this.eventosState().filter(
      (evento) =>
        evento.tipoId === tipoId && evento.subtipoSecuencial === secuencial,
    ).length;
  }

  private validarEvento(input: EventoInput): EventoInput {
    if (!this.tiposService.getTipo(input.tipoId)) {
      throw new Error('El tipo seleccionado no existe.');
    }

    let subtipoSecuencial: number | undefined;
    if (input.subtipoSecuencial !== undefined && input.subtipoSecuencial !== null) {
      if (!this.tiposService.getSubtipo(input.tipoId, input.subtipoSecuencial)) {
        throw new Error('El subtipo seleccionado no existe para el tipo indicado.');
      }
      subtipoSecuencial = input.subtipoSecuencial;
    }

    const descripcionLimpia = input.descripcion?.trim();
    if (descripcionLimpia && descripcionLimpia.length > 500) {
      throw new Error('La descripción no puede superar los 500 caracteres.');
    }
    const descripcion = descripcionLimpia || undefined;

    const calle = input.calle.trim();
    if (!calle) {
      throw new Error('La calle es obligatoria.');
    }
    if (calle.length > 120) {
      throw new Error('La calle no puede superar los 120 caracteres.');
    }

    let altura: number | undefined;
    if (input.altura !== undefined && input.altura !== null) {
      if (!Number.isInteger(input.altura) || input.altura < 1) {
        throw new Error('La altura debe ser un número entero mayor a cero.');
      }
      altura = input.altura;
    }

    const entrecalle1Limpia = input.entrecalle1?.trim() || undefined;
    const entrecalle2Limpia = input.entrecalle2?.trim() || undefined;
    if (Boolean(entrecalle1Limpia) !== Boolean(entrecalle2Limpia)) {
      throw new Error('Las dos entrecalles deben completarse juntas.');
    }

    let entrecalle1: string | undefined;
    let entrecalle2: string | undefined;
    if (entrecalle1Limpia && entrecalle2Limpia) {
      if (entrecalle1Limpia.length > 120 || entrecalle2Limpia.length > 120) {
        throw new Error('Las entrecalles no pueden superar los 120 caracteres.');
      }
      if (entrecalle1Limpia.toLocaleLowerCase('es') === entrecalle2Limpia.toLocaleLowerCase('es')) {
        throw new Error('Las entrecalles deben ser distintas.');
      }
      entrecalle1 = entrecalle1Limpia;
      entrecalle2 = entrecalle2Limpia;
    }

    if (altura === undefined && !(entrecalle1 && entrecalle2)) {
      throw new Error('Indicá una altura o ambas entrecalles.');
    }

    if (!(input.fechaHora instanceof Date) || Number.isNaN(input.fechaHora.getTime())) {
      throw new Error('La fecha y hora son obligatorias.');
    }

    return {
      tipoId: input.tipoId,
      subtipoSecuencial,
      descripcion,
      calle,
      altura,
      entrecalle1,
      entrecalle2,
      fechaHora: new Date(input.fechaHora.getTime()),
    };
  }
}
