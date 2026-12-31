import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subtipo } from '../../models/subtipo';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';
import { ConfirmDialog, ConfirmDialogData } from '../confirm-dialog';
import { SubtipoDialog, SubtipoDialogData } from './subtipo-dialog';

interface SubtipoRow {
  subtipo: Subtipo;
  tipoNombre: string;
  eventos: number;
}

@Component({
  selector: 'app-subtipos-admin',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './subtipos-admin.html',
  styleUrl: '../admin-shared.css',
})
export class SubtiposAdmin {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly rows = computed<SubtipoRow[]>(() => {
    const tiposPorId = new Map(this.admin.tipos().map((tipo) => [tipo.id, tipo.nombre]));
    const eventos = this.admin.eventos();

    return this.admin
      .subtipos()
      .map((subtipo) => ({
        subtipo,
        tipoNombre: tiposPorId.get(subtipo.tipoId) ?? 'Tipo inexistente',
        eventos: eventos.filter(
          (evento) =>
            evento.tipoId === subtipo.tipoId &&
            evento.subtipoSecuencial === subtipo.secuencial,
        ).length,
      }))
      .sort(
        (a, b) =>
          a.tipoNombre.localeCompare(b.tipoNombre, 'es') ||
          a.subtipo.secuencial - b.subtipo.secuencial,
      );
  });

  protected readonly displayedColumns = ['tipo', 'secuencial', 'nombre', 'eventos', 'acciones'];

  protected abrirFormulario(subtipo?: Subtipo): void {
    if (this.admin.tipos().length === 0) {
      this.snackBar.open('Primero creá un tipo para poder agregar subtipos.', 'Cerrar', {
        duration: 5000,
      });
      return;
    }

    const data: SubtipoDialogData = { subtipo };
    const ref = this.dialog.open(SubtipoDialog, {
      width: '480px',
      maxWidth: '95vw',
      data,
    });

    ref.afterClosed().subscribe((guardado) => {
      if (guardado) {
        this.snackBar.open(subtipo ? 'Subtipo actualizado.' : 'Subtipo creado.', 'Cerrar', {
          duration: 3000,
        });
      }
    });
  }

  protected eliminar(row: SubtipoRow): void {
    if (row.eventos > 0) {
      this.snackBar.open(
        'No se puede eliminar el subtipo porque tiene eventos asociados.',
        'Cerrar',
        { duration: 5000 },
      );
      return;
    }

    const data: ConfirmDialogData = {
      titulo: 'Eliminar subtipo',
      mensaje: `¿Eliminar el subtipo "${row.subtipo.nombre}" de ${row.tipoNombre}?`,
    };
    this.dialog
      .open(ConfirmDialog, { width: '420px', maxWidth: '95vw', data })
      .afterClosed()
      .subscribe(async (confirmado) => {
        if (!confirmado) {
          return;
        }

        try {
          await this.admin.eliminarSubtipo(row.subtipo.tipoId, row.subtipo.secuencial);
          this.snackBar.open('Subtipo eliminado.', 'Cerrar', { duration: 3000 });
        } catch (error) {
          this.snackBar.open(getErrorMessage(error), 'Cerrar', { duration: 5000 });
        }
      });
  }
}
