import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Event, EventoInput } from '../../models/event';
import { AdminService } from '../../services/admin.service';
import { getErrorMessage } from '../../shared/error-utils';
import {
  alturaOpcionalValida,
  toDateTimeLocalValue,
  validarUbicacionEvento,
} from '../../shared/evento-form-utils';

export interface EventoDialogData {
  evento?: Event;
}

@Component({
  selector: 'app-evento-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './evento-dialog.html',
  styleUrl: '../../shared/dialog-form.css',
})
export class EventoDialog {
  protected readonly data = inject<EventoDialogData>(MAT_DIALOG_DATA);
  private readonly admin = inject(AdminService);
  private readonly dialogRef = inject<MatDialogRef<EventoDialog, boolean>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly submitted = signal(false);
  protected readonly tipos = computed(() =>
    [...this.admin.tipos()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  );
  protected readonly selectedTipoId = signal<number | null>(this.data.evento?.tipoId ?? null);

  protected readonly form = this.fb.group(
    {
      tipoId: this.fb.control<number | null>(
        this.data.evento?.tipoId ?? null,
        Validators.required,
      ),
      subtipoSecuencial: this.fb.control<number | null>(
        this.data.evento?.subtipoSecuencial ?? null,
      ),
      descripcion: this.fb.control(this.data.evento?.descripcion ?? '', [
        Validators.maxLength(500),
      ]),
      calle: this.fb.control(this.data.evento?.calle ?? '', [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(120),
      ]),
      altura: this.fb.control<number | null>(
        this.data.evento?.altura ?? null,
        [alturaOpcionalValida],
      ),
      entrecalle1: this.fb.control(this.data.evento?.entrecalle1 ?? '', [
        Validators.maxLength(120),
      ]),
      entrecalle2: this.fb.control(this.data.evento?.entrecalle2 ?? '', [
        Validators.maxLength(120),
      ]),
      fechaHora: this.fb.control(
        toDateTimeLocalValue(this.data.evento?.fechaHora ?? new Date()),
        Validators.required,
      ),
    },
    { validators: validarUbicacionEvento },
  );

  protected readonly subtiposDisponibles = computed(() => {
    const tipoId = this.selectedTipoId();
    if (tipoId === null) {
      return [];
    }
    return this.admin
      .subtipos()
      .filter((subtipo) => subtipo.tipoId === tipoId)
      .sort((a, b) => a.secuencial - b.secuencial);
  });

  constructor() {
    this.form.controls.tipoId.valueChanges.subscribe((tipoId) => {
      this.selectedTipoId.set(tipoId);
      this.form.controls.subtipoSecuencial.setValue(null);
    });
  }

  protected async guardar(): Promise<void> {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    if (raw.tipoId === null) {
      this.form.markAllAsTouched();
      return;
    }

    const fechaHora = new Date(raw.fechaHora);
    if (Number.isNaN(fechaHora.getTime())) {
      this.error.set('La fecha y hora no son válidas.');
      return;
    }

    const input: EventoInput = {
      tipoId: raw.tipoId,
      ...(raw.subtipoSecuencial !== null
        ? { subtipoSecuencial: raw.subtipoSecuencial }
        : {}),
      descripcion: raw.descripcion,
      calle: raw.calle,
      altura: raw.altura ?? undefined,
      entrecalle1: raw.entrecalle1,
      entrecalle2: raw.entrecalle2,
      fechaHora,
    };

    this.saving.set(true);
    this.error.set('');
    try {
      if (this.data.evento) {
        await this.admin.actualizarEvento(this.data.evento.id, input);
      } else {
        await this.admin.crearEvento(input);
      }
      this.dialogRef.close(true);
    } catch (error) {
      this.error.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}
