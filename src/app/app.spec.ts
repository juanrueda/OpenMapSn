import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

function createCanvasContextStub(): CanvasRenderingContext2D {
  const context = new Proxy(
    {},
    {
      get(_target, property) {
        if (property === 'canvas') {
          return document.createElement('canvas');
        }
        if (property === 'createLinearGradient') {
          return () => ({ addColorStop: () => undefined });
        }
        if (property === 'getImageData') {
          return () => ({ data: { buffer: new ArrayBuffer(1024) } });
        }
        return () => undefined;
      },
      set() {
        return true;
      },
    },
  );

  return context as unknown as CanvasRenderingContext2D;
}

describe('App', () => {
  beforeEach(async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createCanvasContextStub());

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    })
      .compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Mapas abiertos San Nicolás');
  });
});
