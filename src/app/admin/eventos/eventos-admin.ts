import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Event } from '../../models/event';
import { Subtipo } from '../../models/subtipo';
import { Tipo } from '../../models/tipo';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';
import { ConfirmDialog, ConfirmDialogData } from '../confirm-dialog';
import { EventoDialog, EventoDialogData } from './evento-dialog';

interface EventoRow {
  evento: Event;
  tipoNombre: string;
  subtipoNombre: string;
  direccion: string;
}

@Component({
  selector: 'app-eventos-admin',
  imports: [
    DatePipe,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './eventos-admin.html',
  styleUrl: '../admin-shared.css',
})
export class EventosAdmin {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly rows = computed<EventoRow[]>(() => {
    const tipos = new Map<number, Tipo>(this.admin.tipos().map((tipo) => [tipo.id, tipo]));
    const subtipos = new Map<string, Subtipo>(
      this.admin
        .subtipos()
        .map((subtipo) => [`${subtipo.tipoId}:${subtipo.secuencial}`, subtipo]),
    );

    return this.admin
      .eventos()
      .map((evento) => ({
        evento,
        tipoNombre: tipos.get(evento.tipoId)?.nombre ?? 'Tipo inexistente',
        subtipoNombre:
          evento.subtipoSecuencial === undefined
            ? 'Sin subtipo'
            : (subtipos.get(`${evento.tipoId}:${evento.subtipoSecuencial}`)?.nombre ??
              'Subtipo inexistente'),
        direccion: this.formatearDireccion(evento),
      }))
      .sort((a, b) => b.evento.fechaHora.getTime() - a.evento.fechaHora.getTime());
  });

  protected readonly displayedColumns = [
    'fecha',
    'tipo',
    'subtipo',
    'descripcion',
    'direccion',
    'acciones',
  ];

  protected abrirFormulario(evento?: Event): void {
    if (!evento && this.admin.tipos().length === 0) {
      this.snackBar.open('Primero creá un tipo para poder cargar eventos.', 'Cerrar', {
        duration: 5000,
      });
      return;
    }

    const data: EventoDialogData = { evento };
    const ref = this.dialog.open(EventoDialog, {
      width: '680px',
      maxWidth: '95vw',
      data,
    });

    ref.afterClosed().subscribe((guardado) => {
      if (guardado) {
        this.snackBar.open(evento ? 'Evento actualizado.' : 'Evento creado.', 'Cerrar', {
          duration: 3000,
        });
      }
    });
  }

  protected eliminar(evento: Event): void {
    const data: ConfirmDialogData = {
      titulo: 'Eliminar evento',
      mensaje: evento.descripcion
        ? `¿Eliminar el evento "${evento.descripcion}"?`
        : '¿Eliminar este evento?',
    };
    this.dialog
      .open(ConfirmDialog, { width: '420px', maxWidth: '95vw', data })
      .afterClosed()
      .subscribe(async (confirmado) => {
        if (!confirmado) {
          return;
        }

        try {
          await this.admin.eliminarEvento(evento.id);
          this.snackBar.open('Evento eliminado.', 'Cerrar', { duration: 3000 });
        } catch (error) {
          this.snackBar.open(getErrorMessage(error), 'Cerrar', { duration: 5000 });
        }
      });
  }

  private formatearDireccion(evento: Event): string {
    if (evento.altura !== undefined && evento.entrecalle1 && evento.entrecalle2) {
      return `${evento.calle} ${evento.altura} (entre ${evento.entrecalle1} y ${evento.entrecalle2})`;
    }
    if (evento.altura !== undefined) {
      return `${evento.calle} ${evento.altura}`;
    }
    return `${evento.calle} entre ${evento.entrecalle1} y ${evento.entrecalle2}`;
  }
}
