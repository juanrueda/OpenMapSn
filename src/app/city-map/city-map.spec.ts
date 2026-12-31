import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeatLayer } from 'leaflet.heat';
import { Event } from '../models/event';
import { EventService } from '../services/event.service';
import { EventLocation, GeocodingService } from '../services/geocoding.service';
import { CityMap } from './city-map';

function createCanvasContextStub(): CanvasRenderingContext2D {
  const context = new Proxy(
    {},
    {
      get(_target, property) {
        if (property === 'canvas') {
          return document.createElement('canvas');
        }
        if (property === 'createLinearGradient') {
          return () => ({ addColorStop: () => undefined });
        }
        if (property === 'getImageData') {
          return () => ({ data: { buffer: new ArrayBuffer(1024) } });
        }
        return () => undefined;
      },
      set() {
        return true;
      },
    },
  );

  return context as unknown as CanvasRenderingContext2D;
}

function buildEvent(overrides: Partial<Event> = {}): Event {
  return new Event({
    id: 'test-event',
    tipoId: 1,
    subtipoSecuencial: 1,
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date(),
    ...overrides,
  });
}

describe('CityMap', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createCanvasContextStub());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function createCityMap(
    events: Event[],
    resolveEvent: (event: Event) => Promise<EventLocation | null> = async () => null,
    eventsSignal = signal(events),
  ): Promise<ComponentFixture<CityMap>> {
    await TestBed.configureTestingModule({
      imports: [CityMap],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: EventService,
          useValue: {
            eventos: eventsSignal.asReadonly(),
            getEvento: (id: string) => eventsSignal().find((event) => event.id === id),
          },
        },
        {
          provide: GeocodingService,
          useValue: { resolveEvent },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(CityMap);
    await fixture.whenStable();
    return fixture;
  }

  function lastHeatPoints(setLatLngs: ReturnType<typeof vi.spyOn>): Array<{ lat: number; lng: number }> {
    const calls = setLatLngs.mock.calls;
    return calls[calls.length - 1][0] as Array<{ lat: number; lng: number }>;
  }

  async function flushChanges(fixture: ComponentFixture<CityMap>): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('should create', async () => {
    const fixture = await createCityMap([]);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should initialize the Leaflet map', async () => {
    const fixture = await createCityMap([]);
    const mapElement = (fixture.nativeElement as HTMLElement).querySelector('.leaflet-container');
    expect(mapElement).toBeTruthy();
  });

  it('should render the filters panel', async () => {
    const fixture = await createCityMap([]);
    const panel = (fixture.nativeElement as HTMLElement).querySelector('app-filters-panel');
    expect(panel).toBeTruthy();
  });

  it('should update the heatmap after geocoding events', async () => {
    const setLatLngs = vi.spyOn(HeatLayer.prototype, 'setLatLngs');
    const fixture = await createCityMap([buildEvent()], async () => ({
      lat: -33.35,
      lng: -60.22,
    }));

    await fixture.whenStable();
    fixture.detectChanges();

    const points = lastHeatPoints(setLatLngs);
    expect(points).toHaveLength(1);
    expect(points[0].lat).toBeCloseTo(-33.35);
    expect(points[0].lng).toBeCloseTo(-60.22);
  });

  it('reconciles added, edited and deleted events without stale heat points', async () => {
    const setLatLngs = vi.spyOn(HeatLayer.prototype, 'setLatLngs');
    const eventsSignal = signal<Event[]>([
      buildEvent({ id: 'e1', calle: 'Mitre', altura: 1200 }),
    ]);
    const fixture = await createCityMap(
      eventsSignal(),
      async (event) => ({
        lat: event.calle === 'Mitre' ? -33.35 : -33.4,
        lng: event.calle === 'Mitre' ? -60.22 : -60.25,
      }),
      eventsSignal,
    );

    await flushChanges(fixture);
    expect(lastHeatPoints(setLatLngs)).toHaveLength(1);

    eventsSignal.set([
      buildEvent({ id: 'e1', calle: 'Rivadavia', altura: 450 }),
      buildEvent({ id: 'e2', calle: 'Mitre', altura: 1200 }),
    ]);
    await flushChanges(fixture);

    let points = lastHeatPoints(setLatLngs);
    expect(points).toHaveLength(2);
    expect(points.some((point) => Math.abs(point.lat + 33.4) < 0.0001)).toBe(true);

    eventsSignal.set([]);
    await flushChanges(fixture);

    points = lastHeatPoints(setLatLngs);
    expect(points).toHaveLength(0);
  });
});
