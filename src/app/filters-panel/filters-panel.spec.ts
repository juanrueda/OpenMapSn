import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventFilters } from '../models/event-filters';
import { TiposService } from '../services/tipos.service';
import { FiltersPanel } from './filters-panel';

describe('FiltersPanel', () => {
  let fixture: ComponentFixture<FiltersPanel>;
  let tiposService: TiposService;

  const initialFilters: EventFilters = {
    tipo: 'todos',
    subtipo: 'todos',
    desde: new Date(2025, 11, 30, 0, 0, 0, 0),
    hasta: new Date(2026, 11, 30, 23, 59, 59, 999),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FiltersPanel] }).compileComponents();
    tiposService = TestBed.inject(TiposService);

    const accidente = await tiposService.crearTipo('Accidente');
    const delito = await tiposService.crearTipo('Delito');
    await tiposService.crearSubtipo(accidente.id, 'Choque');
    await tiposService.crearSubtipo(accidente.id, 'Atropello');
    await tiposService.crearSubtipo(delito.id, 'Robo');

    fixture = TestBed.createComponent(FiltersPanel);
    fixture.componentRef.setInput('filters', initialFilters);
    fixture.detectChanges();
  });

  it('renders tipo and subtipo options from the catalog', () => {
    const selects = (fixture.nativeElement as HTMLElement).querySelectorAll('select');
    const tipoOptions = Array.from(selects[0].options).map((option) => option.value);
    const subtipoOptions = Array.from(selects[1].options).map((option) => ({
      value: option.value,
      label: option.textContent?.trim(),
    }));

    expect(tipoOptions).toEqual(['todos', '1', '2']);
    expect(subtipoOptions).toEqual([
      { value: 'todos', label: 'Todos' },
      { value: '1:1', label: 'Accidente · Choque' },
      { value: '1:2', label: 'Accidente · Atropello' },
      { value: '2:1', label: 'Delito · Robo' },
    ]);
  });

  it('resets the subtipo when the tipo changes', () => {
    const emitted: EventFilters[] = [];
    fixture.componentInstance.filtersChange.subscribe((filters) => emitted.push(filters));

    const selects = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLSelectElement>(
      'select',
    );
    selects[0].value = '2';
    selects[0].dispatchEvent(new Event('change'));

    expect(emitted).toHaveLength(1);
    expect(emitted[0].tipo).toBe(2);
    expect(emitted[0].subtipo).toBe('todos');
  });

  it('keeps the subtipo when it belongs to the selected tipo', () => {
    const emitted: EventFilters[] = [];
    fixture.componentInstance.filtersChange.subscribe((filters) => emitted.push(filters));

    fixture.componentRef.setInput('filters', { ...initialFilters, subtipo: '1:2' });
    fixture.detectChanges();

    const tipoSelect = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
      'select',
    )!;
    tipoSelect.value = '1';
    tipoSelect.dispatchEvent(new Event('change'));

    expect(emitted[0].tipo).toBe(1);
    expect(emitted[0].subtipo).toBe('1:2');
  });

  it('emits date changes as day boundaries', () => {
    const emitted: EventFilters[] = [];
    fixture.componentInstance.filtersChange.subscribe((filters) => emitted.push(filters));

    const dateInputs = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLInputElement>('input.mat-datepicker-input');
    expect(dateInputs).toHaveLength(2);

    dateInputs[0].value = '2026-01-15T12:00:00';
    dateInputs[0].dispatchEvent(new Event('input'));
    dateInputs[0].dispatchEvent(new Event('change'));
    dateInputs[1].value = '2026-03-20T12:00:00';
    dateInputs[1].dispatchEvent(new Event('input'));
    dateInputs[1].dispatchEvent(new Event('change'));

    expect(emitted[0].desde).toEqual(new Date(2026, 0, 15, 0, 0, 0, 0));
    expect(emitted[1].hasta).toEqual(new Date(2026, 2, 20, 23, 59, 59, 999));
  });
});
