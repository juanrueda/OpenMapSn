import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventService } from '../services/event.service';
import { CityMap } from './city-map';

describe('CityMap', () => {
  let component: CityMap;
  let fixture: ComponentFixture<CityMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CityMap],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: EventService, useValue: { getEvents: () => [] } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CityMap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the Leaflet map', () => {
    const mapElement = (fixture.nativeElement as HTMLElement).querySelector('.leaflet-container');
    expect(mapElement).toBeTruthy();
  });
});
