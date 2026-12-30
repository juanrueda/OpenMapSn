import { Event, EventType } from './event';

export type CategoryFilter = EventType | 'todos';
export type SubtypeFilter = string | 'todos';

export interface EventFilters {
  categoria: CategoryFilter;
  subtipo: SubtypeFilter;
  desde: Date;
  hasta: Date;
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
    categoria: 'todos',
    subtipo: 'todos',
    desde,
    hasta,
  };
}

export function filterEvents(events: Event[], filters: EventFilters): Event[] {
  const desde = startOfDay(filters.desde).getTime();
  const hasta = endOfDay(filters.hasta).getTime();

  return events.filter((event) => {
    if (filters.categoria !== 'todos' && event.tipo !== filters.categoria) {
      return false;
    }

    if (filters.subtipo !== 'todos' && event.subtipo !== filters.subtipo) {
      return false;
    }

    const eventTime = event.fechaHora.getTime();
    return eventTime >= desde && eventTime <= hasta;
  });
}

export function getSubtypes(events: Event[], categoria: CategoryFilter): string[] {
  return [
    ...new Set(
      events
        .filter((event) => categoria === 'todos' || event.tipo === categoria)
        .map((event) => event.subtipo),
    ),
  ].sort((a, b) => a.localeCompare(b, 'es'));
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
