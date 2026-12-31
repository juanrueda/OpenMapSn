import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../services/admin.service';
import { EventosAdmin } from './eventos-admin';

describe('EventosAdmin', () => {
  let fixture: ComponentFixture<EventosAdmin>;
  let admin: AdminService;
  let dialog: MatDialog;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EventosAdmin] }).compileComponents();
    admin = TestBed.inject(AdminService);
    dialog = TestBed.inject(MatDialog);

    const tipo = await admin.crearTipo('Accidente');
    await admin.crearSubtipo(tipo.id, 'Choque');

    fixture = TestBed.createComponent(EventosAdmin);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((element) => element.remove());
  });

  it('creates an event from the dialog and lists it resolved against tipo and subtipo', async () => {
    const newButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.includes('Nuevo evento'));
    expect(newButton).toBeTruthy();
    newButton!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const dialogRef = dialog.openDialogs[0];
    expect(dialogRef).toBeTruthy();
    const instance = dialogRef.componentInstance as {
      form: {
        patchValue: (value: Record<string, unknown>) => void;
      };
    };
    instance.form.patchValue({
      tipoId: 1,
      subtipoSecuencial: 1,
      descripcion: 'Choque en la esquina',
      calle: 'Mitre',
      altura: 1200,
      fechaHora: '2026-12-30T10:00',
    });
    const submit = document.querySelector<HTMLButtonElement>(
      'app-evento-dialog button[type="submit"]',
    );
    expect(submit).toBeTruthy();
    submit!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(admin.eventos()).toHaveLength(1);
    expect(admin.eventos()[0]).toMatchObject({
      tipoId: 1,
      subtipoSecuencial: 1,
      descripcion: 'Choque en la esquina',
      calle: 'Mitre',
      altura: 1200,
    });
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Choque en la esquina');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Accidente');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Choque');
  });
});
