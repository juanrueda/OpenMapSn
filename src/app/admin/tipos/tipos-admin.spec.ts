import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminService } from '../../services/admin.service';
import { TiposAdmin } from './tipos-admin';

describe('TiposAdmin', () => {
  let fixture: ComponentFixture<TiposAdmin>;
  let admin: AdminService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TiposAdmin] }).compileComponents();
    admin = TestBed.inject(AdminService);
    fixture = TestBed.createComponent(TiposAdmin);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((element) => element.remove());
  });

  it('creates a tipo from the dialog and renders it in the table', async () => {
    const newButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.includes('Nuevo tipo'));
    expect(newButton).toBeTruthy();
    newButton!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const input = document.querySelector<HTMLInputElement>('app-tipo-dialog input');
    expect(input).toBeTruthy();
    input!.value = 'Accidente';
    input!.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveButton = document.querySelector<HTMLButtonElement>(
      'app-tipo-dialog button[type="submit"]',
    );
    expect(saveButton).toBeTruthy();
    saveButton!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(admin.tipos().map((tipo) => tipo.nombre)).toEqual(['Accidente']);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Accidente');
    expect(document.querySelector('app-tipo-dialog')).toBeNull();
  });
});
