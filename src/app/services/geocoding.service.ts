import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CITY_BBOX,
  CITY_CENTER,
  CITY_COUNTRY,
  CITY_NAME,
  CITY_QUERY_CONTEXT,
  CITY_REGION,
  NOMINATIM_BASE_URL,
  OVERPASS_API_URL,
} from '../city-map/city-config';
import { Event } from '../models/event';

export interface EventLocation {
  lat: number;
  lng: number;
}

interface NominatimResult {
  lat: string;
  lon: string;
}

interface OverpassElement {
  type: string;
  lat?: number;
  lon?: number;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

export const GEOCODING_REQUEST_INTERVAL_MS = new InjectionToken<number>(
  'GEOCODING_REQUEST_INTERVAL_MS',
  {
    providedIn: 'root',
    factory: () => 1000,
  },
);

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly http = inject(HttpClient);
  private readonly minIntervalMs = inject(GEOCODING_REQUEST_INTERVAL_MS);
  private readonly cache = new Map<string, Promise<EventLocation | null>>();
  private queue: Promise<void> = Promise.resolve();
  private lastRequestAt = 0;

  resolveEvent(event: Event): Promise<EventLocation | null> {
    if (typeof event.altura === 'number' && event.altura > 0) {
      return this.geocodeAddress(event.calle, event.altura);
    }

    if (event.entrecalle1 && event.entrecalle2) {
      return this.geocodeBlock(event.calle, event.entrecalle1, event.entrecalle2);
    }

    return Promise.resolve(null);
  }

  geocodeAddress(calle: string, altura: number): Promise<EventLocation | null> {
    const cacheKey = `address:${this.normalizeKey(calle)}:${altura}`;
    return this.cached(cacheKey, async () => {
      const viewbox = `${CITY_BBOX.west},${CITY_BBOX.north},${CITY_BBOX.east},${CITY_BBOX.south}`;
      const baseParams = new HttpParams()
        .set('format', 'jsonv2')
        .set('limit', '1')
        .set('countrycodes', 'ar')
        .set('viewbox', viewbox)
        .set('bounded', '1');

      const freeFormLocation = await this.requestNominatim(
        baseParams.set('q', `${calle} ${altura}, ${CITY_QUERY_CONTEXT}`),
      );
      if (freeFormLocation) {
        return freeFormLocation;
      }

      const structuredParams = baseParams
        .set('street', `${altura} ${calle}`)
        .set('city', CITY_NAME)
        .set('state', CITY_REGION)
        .set('country', CITY_COUNTRY);

      return this.requestNominatim(structuredParams);
    });
  }

  geocodeBlock(
    calle: string,
    entrecalle1: string,
    entrecalle2: string,
  ): Promise<EventLocation | null> {
    const cacheKey = `block:${this.normalizeKey(calle)}:${this.normalizeKey(entrecalle1)}:${this.normalizeKey(entrecalle2)}`;
    return this.cached(cacheKey, async () => {
      const firstIntersection = await this.findIntersection(calle, entrecalle1);
      const secondIntersection = await this.findIntersection(calle, entrecalle2);

      if (firstIntersection.length === 0 || secondIntersection.length === 0) {
        return null;
      }

      const first = this.closestToCityCenter(firstIntersection);
      const second = this.closestToCityCenter(secondIntersection);

      return {
        lat: (first.lat + second.lat) / 2,
        lng: (first.lng + second.lng) / 2,
      };
    });
  }

  private cached(
    key: string,
    factory: () => Promise<EventLocation | null>,
  ): Promise<EventLocation | null> {
    const existing = this.cache.get(key);
    if (existing) {
      return existing;
    }

    const result = Promise.resolve()
      .then(factory)
      .catch((error: unknown) => {
        console.warn('No se pudo geocodificar la dirección', error);
        return null;
      });

    this.cache.set(key, result);
    return result;
  }

  private async requestNominatim(params: HttpParams): Promise<EventLocation | null> {
    const url = `${NOMINATIM_BASE_URL}/search?${params.toString()}`;
    const results = await this.enqueue(() =>
      firstValueFrom(
        this.http.get<NominatimResult[]>(url, {
          headers: new HttpHeaders({ 'Accept-Language': 'es' }),
        }),
      ),
    );

    if (!Array.isArray(results) || results.length === 0) {
      return null;
    }

    return this.toLocation(results[0].lat, results[0].lon);
  }

  private async findIntersection(calle: string, crossStreet: string): Promise<EventLocation[]> {
    const bbox = `${CITY_BBOX.south},${CITY_BBOX.west},${CITY_BBOX.north},${CITY_BBOX.east}`;
    const target = this.escapeOverpassRegex(calle);
    const cross = this.escapeOverpassRegex(crossStreet);
    const query =
      '[out:json][timeout:25];' +
      `way["highway"]["name"~"${target}",i](${bbox})->.target;` +
      `way["highway"]["name"~"${cross}",i](${bbox})->.cross;` +
      'node(w.target)->.targetNodes;' +
      'node(w.cross)->.crossNodes;' +
      'node.targetNodes.crossNodes;' +
      'out;';

    const response = await this.enqueue(() =>
      firstValueFrom(
        this.http.post<OverpassResponse>(OVERPASS_API_URL, `data=${encodeURIComponent(query)}`, {
          headers: new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded',
          }),
        }),
      ),
    );

    return (response.elements ?? [])
      .filter(
        (element): element is OverpassElement & { lat: number; lon: number } =>
          element.type === 'node' &&
          typeof element.lat === 'number' &&
          typeof element.lon === 'number',
      )
      .map((element) => ({ lat: element.lat, lng: element.lon }))
      .filter((location) => this.isInsideCity(location));
  }

  private toLocation(latValue: string, lonValue: string): EventLocation | null {
    const lat = Number(latValue);
    const lng = Number(lonValue);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    const location = { lat, lng };
    return this.isInsideCity(location) ? location : null;
  }

  private isInsideCity(location: EventLocation): boolean {
    return (
      location.lat >= CITY_BBOX.south &&
      location.lat <= CITY_BBOX.north &&
      location.lng >= CITY_BBOX.west &&
      location.lng <= CITY_BBOX.east
    );
  }

  private closestToCityCenter(locations: EventLocation[]): EventLocation {
    return locations.reduce((closest, candidate) => {
      const closestDistance =
        (closest.lat - CITY_CENTER[0]) ** 2 + (closest.lng - CITY_CENTER[1]) ** 2;
      const candidateDistance =
        (candidate.lat - CITY_CENTER[0]) ** 2 + (candidate.lng - CITY_CENTER[1]) ** 2;
      return candidateDistance < closestDistance ? candidate : closest;
    });
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const elapsed = Date.now() - this.lastRequestAt;
      const waitMs = Math.max(0, this.minIntervalMs - elapsed);
      if (waitMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }

      this.lastRequestAt = Date.now();
      return task();
    });

    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private normalizeKey(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  private escapeOverpassRegex(value: string): string {
    return value
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/"/g, '\\"');
  }
}
