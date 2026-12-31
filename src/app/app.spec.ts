import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  it('should create the app shell', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).toBeTruthy();
  });

  it('renders the admin dashboard at /admin', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const element = harness.fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-admin')).toBeTruthy();
    expect(element.textContent).toContain('Administración');
    expect(element.textContent).toContain('Eventos');
  });
});
