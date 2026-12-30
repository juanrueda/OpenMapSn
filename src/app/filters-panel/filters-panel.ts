import { Component, computed, input, output } from '@angular/core';
import {
  CategoryFilter,
  EventFilters,
  getSubtypes,
  toDateInputValue,
} from '../models/event-filters';
import { Event } from '../models/event';

@Component({
  selector: 'app-filters-panel',
  templateUrl: './filters-panel.html',
  styleUrl: './filters-panel.css',
})
export class FiltersPanel {
  readonly events = input.required<Event[]>();
  readonly filters = input.required<EventFilters>();
  readonly filtersChange = output<EventFilters>();

  protected readonly categories: { value: CategoryFilter; label: string }[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'accidente', label: 'Accidentes' },
    { value: 'delito', label: 'Delitos' },
  ];

  protected readonly subtypes = computed(() =>
    getSubtypes(this.events(), this.filters().categoria),
  );
  protected readonly desdeValue = computed(() => toDateInputValue(this.filters().desde));
  protected readonly hastaValue = computed(() => toDateInputValue(this.filters().hasta));

  protected onCategoryChange(value: string): void {
    const categoria = value as CategoryFilter;
    const current = this.filters();
    const subtypes = getSubtypes(this.events(), categoria);
    const subtipo =
      current.subtipo !== 'todos' && subtypes.includes(current.subtipo) ? current.subtipo : 'todos';

    this.filtersChange.emit({ ...current, categoria, subtipo });
  }

  protected onSubtypeChange(value: string): void {
    this.filtersChange.emit({ ...this.filters(), subtipo: value });
  }

  protected onDesdeChange(value: string): void {
    const date = this.parseDate(value, 'start');
    if (date) {
      this.filtersChange.emit({ ...this.filters(), desde: date });
    }
  }

  protected onHastaChange(value: string): void {
    const date = this.parseDate(value, 'end');
    if (date) {
      this.filtersChange.emit({ ...this.filters(), hasta: date });
    }
  }

  private parseDate(value: string, boundary: 'start' | 'end'): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return boundary === 'start'
      ? new Date(year, month - 1, day, 0, 0, 0, 0)
      : new Date(year, month - 1, day, 23, 59, 59, 999);
  }
}
