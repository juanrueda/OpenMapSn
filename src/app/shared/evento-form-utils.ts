import { AbstractControl, ValidationErrors } from '@angular/forms';

export function alturaOpcionalValida(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? null
    : { enteroPositivo: true };
}

export function validarUbicacionEvento(group: AbstractControl): ValidationErrors | null {
  const altura = group.get('altura')?.value;
  const entrecalle1 = String(group.get('entrecalle1')?.value ?? '').trim();
  const entrecalle2 = String(group.get('entrecalle2')?.value ?? '').trim();

  const tieneAltura = altura !== null && altura !== undefined && altura !== '';
  const tieneEntrecalle1 = entrecalle1.length > 0;
  const tieneEntrecalle2 = entrecalle2.length > 0;

  if (tieneEntrecalle1 !== tieneEntrecalle2) {
    return { entrecallesIncompletas: true };
  }

  if (
    tieneEntrecalle1 &&
    tieneEntrecalle2 &&
    entrecalle1.toLocaleLowerCase('es') === entrecalle2.toLocaleLowerCase('es')
  ) {
    return { entrecallesIguales: true };
  }

  if (!tieneAltura && !(tieneEntrecalle1 && tieneEntrecalle2)) {
    return { ubicacionRequerida: true };
  }

  return null;
}

export function toDateTimeLocalValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}
