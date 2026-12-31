import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { CityMap } from '../city-map/city-map';
import { TiposService } from '../services/tipos.service';

@Component({
  selector: 'app-map-page',
  imports: [CityMap, MatButtonModule, MatIconModule, MatToolbarModule, RouterLink],
  templateUrl: './map-page.html',
  styleUrl: './map-page.css',
})
export class MapPage {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly tiposService = inject(TiposService);

  protected readonly filtersOpened = signal(true);

  protected toggleFilters(): void {
    this.filtersOpened.update((opened) => !opened);
  }

  protected async abrirReporte(): Promise<void> {
    if (this.tiposService.tipos().length === 0) {
      this.snackBar.open(
        'Todavía no hay tipos disponibles. Un administrador debe crear al menos uno.',
        'Cerrar',
        { duration: 5000 },
      );
      return;
    }

    const { ReportarEventoDialog } = await import('./reportar-evento-dialog');
    this.dialog
      .open(ReportarEventoDialog, { width: '680px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((reportado) => {
        if (reportado) {
          this.snackBar.open('Evento reportado.', 'Cerrar', { duration: 3000 });
        }
      });
  }
}
