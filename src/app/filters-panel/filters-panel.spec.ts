import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Event as MapEvent } from '../models/event';
import { EventFilters } from '../models/event-filters';
import { FiltersPanel } from './filters-panel';

function buildEvent(overrides: Partial<MapEvent>): MapEvent {
  return new MapEvent({
    id: 'event',
    tipo: 'accidente',
    subtipo: 'choque',
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date('2026-12-01T10:00:00'),
    ...overrides,
  });
}

describe('FiltersPanel', () => {
  let fixture: ComponentFixture<FiltersPanel>;
  const events = [
    buildEvent({ id: '1', tipo: 'accidente', subtipo: 'choque' }),
    buildEvent({ id: '2', tipo: 'accidente', subtipo: 'atropello' }),
    buildEvent({ id: '3', tipo: 'delito', subtipo: 'robo' }),
  ];
  const initialFilters: EventFilters = {
    categoria: 'todos',
    subtipo: 'todos',
    desde: new Date(2025, 11, 30, 0, 0, 0, 0),
    hasta: new Date(2026, 11, 30, 23, 59, 59, 999),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FiltersPanel] }).compileComponents();

    fixture = TestBed.createComponent(FiltersPanel);
    fixture.componentRef.setInput('events', events);
    fixture.componentRef.setInput('filters', initialFilters);
    fixture.detectChanges();
  });

  it('renders category and subtype options', () => {
    const selects = (fixture.nativeElement as HTMLElement).querySelectorAll('select');
    const categoryOptions = Array.from(selects[0].options).map((option) => option.value);
    const subtypeOptions = Array.from(selects[1].options).map((option) => option.value);

    expect(categoryOptions).toEqual(['todos', 'accidente', 'delito']);
    expect(subtypeOptions).toEqual(['todos', 'atropello', 'choque', 'robo']);
  });

  it('resets the subtype when the category changes', () => {
    const emitted: EventFilters[] = [];
    fixture.componentInstance.filtersChange.subscribe((filters) => emitted.push(filters));

    const selects = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLSelectElement>('select');
    const categorySelect = selects[0];
    categorySelect.value = 'delito';
    categorySelect.dispatchEvent(new Event('change'));

    expect(emitted).toHaveLength(1);
    expect(emitted[0].categoria).toBe('delito');
    expect(emitted[0].subtipo).toBe('todos');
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
