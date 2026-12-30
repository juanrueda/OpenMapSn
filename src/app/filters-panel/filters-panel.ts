import { Component, computed, input, output } from '@angular/core';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  CategoryFilter,
  EventFilters,
  endOfDay,
  getSubtypes,
  startOfDay,
} from '../models/event-filters';
import { Event } from '../models/event';

@Component({
  selector: 'app-filters-panel',
  imports: [MatDatepickerModule, MatDividerModule, MatFormFieldModule, MatInputModule],
  providers: [provideNativeDateAdapter(), { provide: MAT_DATE_LOCALE, useValue: 'es-AR' }],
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

  protected onDesdeChange(date: Date | null): void {
    if (date) {
      this.filtersChange.emit({ ...this.filters(), desde: startOfDay(date) });
    }
  }

  protected onHastaChange(date: Date | null): void {
    if (date) {
      this.filtersChange.emit({ ...this.filters(), hasta: endOfDay(date) });
    }
  }
}
