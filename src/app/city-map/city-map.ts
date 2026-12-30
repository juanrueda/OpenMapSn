import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import * as L from 'leaflet';
import { HeatLayer } from 'leaflet.heat';
import { FiltersPanel } from '../filters-panel/filters-panel';
import { Event } from '../models/event';
import { createDefaultFilters, filterEvents } from '../models/event-filters';
import { EventService } from '../services/event.service';
import { EventLocation, GeocodingService } from '../services/geocoding.service';
import { CITY_CENTER, CITY_ZOOM } from './city-config';

interface ResolvedEvent {
  event: Event;
  location: EventLocation;
}

@Component({
  selector: 'app-city-map',
  imports: [FiltersPanel, MatSidenavModule],
  templateUrl: './city-map.html',
  styleUrl: './city-map.css',
})
export class CityMap implements AfterViewInit, OnDestroy {
  private readonly mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('map');
  private readonly eventService = inject(EventService);
  private readonly geocodingService = inject(GeocodingService);

  readonly filtersOpened = input(true);
  readonly filtersOpenedChange = output<boolean>();

  protected readonly events = this.eventService.events;
  protected readonly filters = signal(createDefaultFilters());

  private readonly resolvedEvents = signal<ResolvedEvent[]>([]);
  protected readonly heatPoints = computed<[number, number, number][]>(() => {
    const resolved = this.resolvedEvents();
    const allowedIds = new Set(
      filterEvents(
        resolved.map(({ event }) => event),
        this.filters(),
      ).map((event) => event.id),
    );

    return resolved
      .filter(({ event }) => allowedIds.has(event.id))
      .map(({ location }) => [location.lat, location.lng, 1]);
  });

  private map?: L.Map;
  private heatLayer?: HeatLayer;
  private resizeObserver?: ResizeObserver;

  constructor() {
    effect(() => {
      const points = this.heatPoints();
      const heatLayer = this.heatLayer;
      if (!heatLayer) {
        return;
      }

      heatLayer.setLatLngs(points.map(([lat, lng, intensity]) => L.latLng(lat, lng, intensity)));
    });
  }

  ngAfterViewInit(): void {
    const map = L.map(this.mapContainer().nativeElement).setView(CITY_CENTER, CITY_ZOOM);
    this.map = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    this.heatLayer = new HeatLayer([], {
      radius: 55,
      blur: 45,
      // Keep the red hue vivid while capping opacity so streets remain visible through it.
      max: 5,
      minOpacity: 0.1,
      maxZoom: CITY_ZOOM,
      gradient: {
        0.12: '#4ade80',
        0.25: '#fde047',
        0.35: '#fb923c',
        0.45: '#ef4444',
        1: '#dc2626',
      },
    });
    // leaflet.heat 1.x types target Leaflet 2 generics, while this app uses Leaflet 1.9.
    map.addLayer(this.heatLayer as unknown as L.Layer);

    this.updateHeatLayer();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.map?.invalidateSize());
      this.resizeObserver.observe(this.mapContainer().nativeElement);
    }
    void this.loadResolvedEvents(map);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    const map = this.map;
    this.map = undefined;
    this.heatLayer = undefined;
    map?.remove();
  }

  private updateHeatLayer(): void {
    this.heatLayer?.setLatLngs(
      this.heatPoints().map(([lat, lng, intensity]) => L.latLng(lat, lng, intensity)),
    );
  }

  private async loadResolvedEvents(map: L.Map): Promise<void> {
    for (const event of this.events()) {
      const location = await this.geocodingService.resolveEvent(event);
      if (this.map !== map) {
        return;
      }

      if (location) {
        this.resolvedEvents.update((current) => [...current, { event, location }]);
      }
    }
  }
}
