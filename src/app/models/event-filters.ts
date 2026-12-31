import { Event } from './event';
import { Subtipo } from './subtipo';
import { Tipo } from './tipo';

export type TipoFilter = number | 'todos';
export type SubtipoFilter = string | 'todos';

export interface EventFilters {
  tipo: TipoFilter;
  subtipo: SubtipoFilter;
  desde: Date;
  hasta: Date;
}

export interface SubtipoOption {
  key: string;
  tipoId: number;
  secuencial: number;
  nombre: string;
  etiqueta: string;
}

export function crearSubtipoKey(tipoId: number, secuencial: number): string {
  return `${tipoId}:${secuencial}`;
}

export function parsearSubtipoKey(
  key: string,
): { tipoId: number; secuencial: number } | null {
  const match = /^(\d+):(\d+)$/.exec(key);
  if (!match) {
    return null;
  }

  const tipoId = Number(match[1]);
  const secuencial = Number(match[2]);
  if (tipoId < 1 || secuencial < 1) {
    return null;
  }

  return { tipoId, secuencial };
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function createDefaultFilters(referenceDate: Date = new Date()): EventFilters {
  const hasta = endOfDay(referenceDate);
  const desde = startOfDay(
    new Date(referenceDate.getFullYear() - 1, referenceDate.getMonth(), referenceDate.getDate()),
  );

  return {
    tipo: 'todos',
    subtipo: 'todos',
    desde,
    hasta,
  };
}

export function filterEvents(events: Event[], filters: EventFilters): Event[] {
  const desde = startOfDay(filters.desde).getTime();
  const hasta = endOfDay(filters.hasta).getTime();
  const subtipoSeleccionado =
    filters.subtipo === 'todos' ? null : parsearSubtipoKey(filters.subtipo);

  return events.filter((event) => {
    if (filters.tipo !== 'todos' && event.tipoId !== filters.tipo) {
      return false;
    }

    if (
      subtipoSeleccionado &&
      (event.tipoId !== subtipoSeleccionado.tipoId ||
        event.subtipoSecuencial !== subtipoSeleccionado.secuencial)
    ) {
      return false;
    }

    const eventTime = event.fechaHora.getTime();
    return eventTime >= desde && eventTime <= hasta;
  });
}

export function getSubtipoOptions(
  tipos: Tipo[],
  subtipos: Subtipo[],
  tipoFiltro: TipoFilter,
): SubtipoOption[] {
  const tiposPorId = new Map(tipos.map((tipo) => [tipo.id, tipo]));

  return subtipos
    .filter((subtipo) => tipoFiltro === 'todos' || subtipo.tipoId === tipoFiltro)
    .flatMap((subtipo) => {
      const tipo = tiposPorId.get(subtipo.tipoId);
      if (!tipo) {
        return [];
      }

      return [
        {
          key: crearSubtipoKey(subtipo.tipoId, subtipo.secuencial),
          tipoId: subtipo.tipoId,
          secuencial: subtipo.secuencial,
          nombre: subtipo.nombre,
          etiqueta:
            tipoFiltro === 'todos' ? `${tipo.nombre} · ${subtipo.nombre}` : subtipo.nombre,
          tipoNombre: tipo.nombre,
        },
      ];
    })
    .sort(
      (a, b) =>
        a.tipoNombre.localeCompare(b.tipoNombre, 'es') ||
        a.secuencial - b.secuencial,
    )
    .map(({ tipoNombre: _tipoNombre, ...option }) => option);
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
