import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Tipo } from '../../models/tipo';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';
import { ConfirmDialog, ConfirmDialogData } from '../confirm-dialog';
import { TipoDialog, TipoDialogData } from './tipo-dialog';

@Component({
  selector: 'app-tipos-admin',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './tipos-admin.html',
  styleUrl: '../admin-shared.css',
})
export class TiposAdmin {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly tipos = computed(() =>
    [...this.admin.tipos()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  );
  protected readonly subtipos = this.admin.subtipos;
  protected readonly eventos = this.admin.eventos;
  protected readonly displayedColumns = ['id', 'nombre', 'subtipos', 'eventos', 'acciones'];

  protected contarSubtipos(tipoId: number): number {
    return this.subtipos().filter((subtipo) => subtipo.tipoId === tipoId).length;
  }

  protected contarEventos(tipoId: number): number {
    return this.eventos().filter((evento) => evento.tipoId === tipoId).length;
  }

  protected abrirFormulario(tipo?: Tipo): void {
    const data: TipoDialogData = { tipo };
    const ref = this.dialog.open(TipoDialog, {
      width: '440px',
      maxWidth: '95vw',
      data,
    });

    ref.afterClosed().subscribe((guardado) => {
      if (guardado) {
        this.snackBar.open(tipo ? 'Tipo actualizado.' : 'Tipo creado.', 'Cerrar', {
          duration: 3000,
        });
      }
    });
  }

  protected eliminar(tipo: Tipo): void {
    const motivo = this.motivoBloqueo(tipo);
    if (motivo) {
      this.snackBar.open(motivo, 'Cerrar', { duration: 5000 });
      return;
    }

    const data: ConfirmDialogData = {
      titulo: 'Eliminar tipo',
      mensaje: `¿Eliminar el tipo "${tipo.nombre}"?`,
    };
    this.dialog
      .open(ConfirmDialog, { width: '420px', maxWidth: '95vw', data })
      .afterClosed()
      .subscribe(async (confirmado) => {
        if (!confirmado) {
          return;
        }

        try {
          await this.admin.eliminarTipo(tipo.id);
          this.snackBar.open('Tipo eliminado.', 'Cerrar', { duration: 3000 });
        } catch (error) {
          this.snackBar.open(getErrorMessage(error), 'Cerrar', { duration: 5000 });
        }
      });
  }

  private motivoBloqueo(tipo: Tipo): string | null {
    if (this.contarSubtipos(tipo.id) > 0) {
      return 'No se puede eliminar el tipo porque tiene subtipos asociados.';
    }
    if (this.contarEventos(tipo.id) > 0) {
      return 'No se puede eliminar el tipo porque tiene eventos asociados.';
    }
    return null;
  }
}
