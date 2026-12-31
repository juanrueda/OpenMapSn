import { Component, computed, inject, input, output } from '@angular/core';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  EventFilters,
  SubtipoFilter,
  TipoFilter,
  endOfDay,
  getSubtipoOptions,
  startOfDay,
} from '../models/event-filters';
import { TiposService } from '../services/tipos.service';

@Component({
  selector: 'app-filters-panel',
  imports: [MatDatepickerModule, MatDividerModule, MatFormFieldModule, MatInputModule],
  providers: [provideNativeDateAdapter(), { provide: MAT_DATE_LOCALE, useValue: 'es-AR' }],
  templateUrl: './filters-panel.html',
  styleUrl: './filters-panel.css',
})
export class FiltersPanel {
  private readonly tiposService = inject(TiposService);

  readonly filters = input.required<EventFilters>();
  readonly filtersChange = output<EventFilters>();

  protected readonly tipos = this.tiposService.tipos;
  protected readonly subtipoOptions = computed(() =>
    getSubtipoOptions(this.tipos(), this.tiposService.subtipos(), this.filters().tipo),
  );

  protected onTipoChange(value: string): void {
    const tipo: TipoFilter = value === 'todos' ? 'todos' : Number(value);
    const current = this.filters();
    const options = getSubtipoOptions(
      this.tipos(),
      this.tiposService.subtipos(),
      tipo,
    );
    const subtipo =
      current.subtipo !== 'todos' && options.some((option) => option.key === current.subtipo)
        ? current.subtipo
        : 'todos';

    this.filtersChange.emit({ ...current, tipo, subtipo });
  }

  protected onSubtipoChange(value: string): void {
    this.filtersChange.emit({ ...this.filters(), subtipo: value as SubtipoFilter });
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
