import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Event } from '../models/event';
import { EventService } from '../services/event.service';
import { GeocodingService } from '../services/geocoding.service';
import { CITY_CENTER, CITY_ZOOM } from './city-config';

@Component({
  selector: 'app-city-map',
  templateUrl: './city-map.html',
  styleUrl: './city-map.css',
})
export class CityMap implements AfterViewInit, OnDestroy {
  private readonly mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('map');
  private readonly eventService = inject(EventService);
  private readonly geocodingService = inject(GeocodingService);
  private map?: L.Map;

  ngAfterViewInit(): void {
    const map = L.map(this.mapContainer().nativeElement).setView(CITY_CENTER, CITY_ZOOM);
    this.map = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    void this.loadEventMarkers(map);
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = undefined;
  }

  private async loadEventMarkers(map: L.Map): Promise<void> {
    for (const event of this.eventService.getEvents()) {
      const location = await this.geocodingService.resolveEvent(event);
      if (this.map !== map) {
        return;
      }

      if (!location) {
        continue;
      }

      const isAccident = event.tipo === 'accidente';
      L.circleMarker([location.lat, location.lng], {
        radius: 6,
        color: isAccident ? '#b91c1c' : '#5b21b6',
        fillColor: isAccident ? '#ef4444' : '#8b5cf6',
        fillOpacity: 0.85,
        weight: 1,
      })
        .addTo(map)
        .bindTooltip(this.formatTooltip(event));
    }
  }

  private formatTooltip(event: Event): string {
    const address = event.altura
      ? `${event.calle} ${event.altura}`
      : `${event.calle} entre ${event.entrecalle1} y ${event.entrecalle2}`;
    return `${event.tipo} · ${event.subtipo}<br>${event.descripcion}<br>${address}`;
  }
}
