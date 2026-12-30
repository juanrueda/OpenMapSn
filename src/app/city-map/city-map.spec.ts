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

function buildEvent(): Event {
  return new Event({
    id: 'test-event',
    tipo: 'accidente',
    subtipo: 'choque',
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    altura: 1200,
    fechaHora: new Date(),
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
  ): Promise<ComponentFixture<CityMap>> {
    const eventsSignal = signal(events);

    await TestBed.configureTestingModule({
      imports: [CityMap],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: EventService,
          useValue: { events: eventsSignal, getEvents: () => events },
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

    await Promise.resolve();
    fixture.detectChanges();
    await fixture.whenStable();

    const calls = setLatLngs.mock.calls;
    const lastPoints = calls[calls.length - 1][0] as Array<{ lat: number; lng: number }>;
    expect(lastPoints).toHaveLength(1);
    expect(lastPoints[0].lat).toBeCloseTo(-33.35);
    expect(lastPoints[0].lng).toBeCloseTo(-60.22);
  });
});
