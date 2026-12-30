import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CityMap } from './city-map/city-map';

@Component({
  imports: [RouterOutlet, CityMap],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('OpenMapSn');
}
