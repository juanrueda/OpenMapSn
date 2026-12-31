import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { EventService } from '../services/event.service';
import { TiposService } from '../services/tipos.service';
import { ReportarEventoDialog } from './reportar-evento-dialog';

interface DialogForm {
  form: {
    patchValue: (value: Record<string, unknown>) => void;
  };
}

describe('ReportarEventoDialog', () => {
  let eventService: EventService;
  let tiposService: TiposService;
  let dialog: MatDialog;
  let appRef: ApplicationRef;
  let tipoId: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();
    eventService = TestBed.inject(EventService);
    tiposService = TestBed.inject(TiposService);
    dialog = TestBed.inject(MatDialog);
    appRef = TestBed.inject(ApplicationRef);

    const tipo = await tiposService.crearTipo('Accidente');
    await tiposService.crearSubtipo(tipo.id, 'Choque');
    tipoId = tipo.id;
  });

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((element) => element.remove());
  });

  async function openDialog(): Promise<DialogForm> {
    dialog.open(ReportarEventoDialog, { width: '680px', maxWidth: '95vw' });
    await appRef.whenStable();
    appRef.tick();
    return dialog.openDialogs[0].componentInstance as DialogForm;
  }

  async function submit(): Promise<void> {
    const button = document.querySelector<HTMLButtonElement>(
      'app-reportar-evento-dialog button[type="submit"]',
    );
    expect(button).toBeTruthy();
    button!.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await appRef.whenStable();
    appRef.tick();
  }

  it('does not render a description field', async () => {
    await openDialog();
    expect(document.querySelector('app-reportar-evento-dialog textarea')).toBeNull();
  });

  it('reports an event without subtipo or descripcion using calle and altura', async () => {
    const instance = await openDialog();
    instance.form.patchValue({
      tipoId,
      subtipoSecuencial: null,
      calle: 'Mitre',
      altura: 1200,
      fechaHora: '2026-12-30T10:00',
    });
    await submit();

    expect(eventService.eventos()).toHaveLength(1);
    expect(eventService.eventos()[0]).toMatchObject({
      tipoId,
      calle: 'Mitre',
      altura: 1200,
      fechaHora: new Date('2026-12-30T10:00'),
    });
    expect(eventService.eventos()[0].subtipoSecuencial).toBeUndefined();
    expect(eventService.eventos()[0].descripcion).toBeUndefined();
  });

  it('reports an event with optional subtipo and only entrecalles', async () => {
    const instance = await openDialog();
    instance.form.patchValue({
      tipoId,
      subtipoSecuencial: 1,
      calle: 'Rivadavia',
      altura: null,
      entrecalle1: 'Alsina',
      entrecalle2: 'Pellegrini',
      fechaHora: '2026-12-29T18:30',
    });
    await submit();

    expect(eventService.eventos()).toHaveLength(1);
    expect(eventService.eventos()[0]).toMatchObject({
      tipoId,
      subtipoSecuencial: 1,
      calle: 'Rivadavia',
      entrecalle1: 'Alsina',
      entrecalle2: 'Pellegrini',
      fechaHora: new Date('2026-12-29T18:30'),
    });
    expect(eventService.eventos()[0].altura).toBeUndefined();
  });

  it('reports an event with altura and entrecalles at the same time', async () => {
    const instance = await openDialog();
    instance.form.patchValue({
      tipoId,
      calle: 'Mitre',
      altura: 1200,
      entrecalle1: 'Belgrano',
      entrecalle2: 'San Martín',
      fechaHora: '2026-12-30T10:00',
    });
    await submit();

    expect(eventService.eventos()).toHaveLength(1);
    expect(eventService.eventos()[0]).toMatchObject({
      calle: 'Mitre',
      altura: 1200,
      entrecalle1: 'Belgrano',
      entrecalle2: 'San Martín',
    });
  });

  it('rejects the report when both altura and entrecalles are empty', async () => {
    const instance = await openDialog();
    instance.form.patchValue({
      tipoId,
      calle: 'Mitre',
      altura: null,
      entrecalle1: '',
      entrecalle2: '',
      fechaHora: '2026-12-30T10:00',
    });
    await submit();

    expect(eventService.eventos()).toEqual([]);
    expect(document.querySelector('app-reportar-evento-dialog')?.textContent).toContain(
      'Ingresá una altura o ambas entrecalles',
    );
  });
});
