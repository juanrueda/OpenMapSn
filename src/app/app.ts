import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { CityMap } from './city-map/city-map';

@Component({
  imports: [RouterOutlet, CityMap, MatToolbarModule, MatButtonModule, MatIconModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('OpenMapSn');
  protected readonly filtersOpened = signal(true);

  protected toggleFilters(): void {
    this.filtersOpened.update((opened) => !opened);
  }
}
