import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Tipo } from '../../models/tipo';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';

export interface TipoDialogData {
  tipo?: Tipo;
}

@Component({
  selector: 'app-tipo-dialog',
  imports: [MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './tipo-dialog.html',
  styleUrl: '../../shared/dialog-form.css',
})
export class TipoDialog {
  protected readonly data = inject<TipoDialogData>(MAT_DIALOG_DATA);
  private readonly admin = inject(AdminService);
  private readonly dialogRef = inject<MatDialogRef<TipoDialog, boolean>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.fb.group({
    nombre: [
      this.data.tipo?.nombre ?? '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(60)],
    ],
  });

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    try {
      const nombre = this.form.getRawValue().nombre;
      if (this.data.tipo) {
        await this.admin.actualizarTipo(this.data.tipo.id, nombre);
      } else {
        await this.admin.crearTipo(nombre);
      }
      this.dialogRef.close(true);
    } catch (error) {
      this.error.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}
