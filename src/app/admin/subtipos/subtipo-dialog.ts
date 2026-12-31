import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Subtipo } from '../../models/subtipo';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';

export interface SubtipoDialogData {
  subtipo?: Subtipo;
}

@Component({
  selector: 'app-subtipo-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './subtipo-dialog.html',
  styleUrl: '../../shared/dialog-form.css',
})
export class SubtipoDialog {
  protected readonly data = inject<SubtipoDialogData>(MAT_DIALOG_DATA);
  private readonly admin = inject(AdminService);
  private readonly dialogRef = inject<MatDialogRef<SubtipoDialog, boolean>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly tipos = computed(() =>
    [...this.admin.tipos()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  );

  protected readonly form = this.fb.group({
    tipoId: this.fb.control<number | null>(
      {
        value: this.data.subtipo?.tipoId ?? null,
        disabled: Boolean(this.data.subtipo),
      },
      Validators.required,
    ),
    nombre: this.fb.control(this.data.subtipo?.nombre ?? '', [
      Validators.required,
      Validators.pattern(/\S/),
      Validators.maxLength(60),
    ]),
  });

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { tipoId, nombre } = this.form.getRawValue();
    if (tipoId === null) {
      this.form.controls.tipoId.markAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    try {
      if (this.data.subtipo) {
        await this.admin.actualizarSubtipo(
          this.data.subtipo.tipoId,
          this.data.subtipo.secuencial,
          nombre,
        );
      } else {
        await this.admin.crearSubtipo(tipoId, nombre);
      }
      this.dialogRef.close(true);
    } catch (error) {
      this.error.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}
