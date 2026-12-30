import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Event } from '../models/event';
import {
  GEOCODING_REQUEST_INTERVAL_MS,
  GeocodingService,
} from './geocoding.service';

const nextTick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function buildEvent(overrides: Partial<Event>): Event {
  return new Event({
    id: 'test-event',
    tipo: 'accidente',
    subtipo: 'choque',
    descripcion: 'Evento de prueba',
    calle: 'Mitre',
    fechaHora: new Date('2026-12-30T10:00:00'),
    ...overrides,
  });
}

describe('GeocodingService', () => {
  let service: GeocodingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GEOCODING_REQUEST_INTERVAL_MS, useValue: 0 },
      ],
    });

    service = TestBed.inject(GeocodingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('resolves calle + altura via Nominatim', async () => {
    const promise = service.resolveEvent(buildEvent({ calle: 'Mitre', altura: 1200 }));
    await nextTick();

    const request = http.expectOne((req) =>
      req.url.startsWith('https://nominatim.openstreetmap.org/search'),
    );
    const params = new URL(request.request.urlWithParams).searchParams;
    expect(params.get('q')).toBe(
      'Mitre 1200, San Nicolás de los Arroyos, Buenos Aires, Argentina',
    );
    expect(params.get('bounded')).toBe('1');
    expect(params.get('viewbox')).toBe('-60.327646,-33.288064,-60.143505,-33.438604');

    request.flush([{ lat: '-33.35', lon: '-60.22' }]);

    await expect(promise).resolves.toEqual({ lat: -33.35, lng: -60.22 });
  });

  it('falls back to the structured Nominatim query when free-form search has no results', async () => {
    const promise = service.resolveEvent(buildEvent({ calle: 'Belgrano', altura: 1620 }));
    await nextTick();

    const firstRequest = http.expectOne((req) =>
      req.url.startsWith('https://nominatim.openstreetmap.org/search'),
    );
    const firstParams = new URL(firstRequest.request.urlWithParams).searchParams;
    expect(firstParams.get('q')).toContain('Belgrano 1620');
    firstRequest.flush([]);

    await nextTick();

    const secondRequest = http.expectOne((req) =>
      req.url.startsWith('https://nominatim.openstreetmap.org/search'),
    );
    const secondParams = new URL(secondRequest.request.urlWithParams).searchParams;
    expect(secondParams.get('street')).toBe('1620 Belgrano');
    expect(secondParams.get('city')).toBe('San Nicolás de los Arroyos');
    expect(secondParams.get('state')).toBe('Buenos Aires');
    expect(secondParams.get('country')).toBe('Argentina');
    secondRequest.flush([{ lat: '-33.34', lon: '-60.21' }]);

    await expect(promise).resolves.toEqual({ lat: -33.34, lng: -60.21 });
  });

  it('resolves calle + entrecalles via Overpass using the midpoint of both intersections', async () => {
    const promise = service.resolveEvent(
      buildEvent({
        calle: 'Mitre',
        entrecalle1: 'San Martín',
        entrecalle2: 'Urquiza',
      }),
    );
    await nextTick();

    const firstRequest = http.expectOne((req) => req.url === 'https://overpass-api.de/api/interpreter');
    expect(firstRequest.request.method).toBe('POST');
    const firstBody = decodeURIComponent(firstRequest.request.body as string);
    expect(firstBody).toContain('Mitre');
    expect(firstBody).toContain('San Martín');
    firstRequest.flush({
      elements: [{ type: 'node', lat: -33.3323836, lon: -60.220685 }],
    });

    await nextTick();

    const secondRequest = http.expectOne((req) => req.url === 'https://overpass-api.de/api/interpreter');
    const secondBody = decodeURIComponent(secondRequest.request.body as string);
    expect(secondBody).toContain('Urquiza');
    secondRequest.flush({
      elements: [{ type: 'node', lat: -33.3304135, lon: -60.2187725 }],
    });

    const location = await promise;
    expect(location).not.toBeNull();
    expect(location!.lat).toBeCloseTo((-33.3323836 + -33.3304135) / 2, 6);
    expect(location!.lng).toBeCloseTo((-60.220685 + -60.2187725) / 2, 6);
  });

  it('caches results for identical addresses', async () => {
    const first = service.geocodeAddress('Mitre', 1200);
    const second = service.geocodeAddress('mitre', 1200);
    await nextTick();

    const request = http.expectOne((req) => req.url.startsWith('https://nominatim.openstreetmap.org/search'));
    request.flush([{ lat: '-33.35', lon: '-60.22' }]);

    await expect(first).resolves.toEqual({ lat: -33.35, lng: -60.22 });
    await expect(second).resolves.toEqual({ lat: -33.35, lng: -60.22 });
  });

  it('returns null when the address cannot be resolved', async () => {
    const promise = service.resolveEvent(buildEvent({ calle: 'Calle Inexistente', altura: 999 }));
    await nextTick();

    const firstRequest = http.expectOne((req) => req.url.startsWith('https://nominatim.openstreetmap.org/search'));
    firstRequest.flush([]);

    await nextTick();

    const secondRequest = http.expectOne((req) => req.url.startsWith('https://nominatim.openstreetmap.org/search'));
    secondRequest.flush([]);

    await expect(promise).resolves.toBeNull();
  });

  it('returns null on HTTP errors', async () => {
    const promise = service.geocodeAddress('Mitre', 1200);
    await nextTick();

    const request = http.expectOne((req) => req.url.startsWith('https://nominatim.openstreetmap.org/search'));
    request.flush('error', { status: 500, statusText: 'Server Error' });

    await expect(promise).resolves.toBeNull();
  });

  it('returns null when the event has neither altura nor entrecalles', async () => {
    const promise = service.resolveEvent(buildEvent({ calle: 'Mitre' }));

    await expect(promise).resolves.toBeNull();
  });
});
