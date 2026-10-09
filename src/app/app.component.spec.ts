import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should identify a project detail route', () => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue(
      '/projects/sanaye3i',
    );
    const fixture = TestBed.createComponent(AppComponent);

    expect(fixture.componentInstance.isProjectDetailPage).toBeTrue();
  });

  it('should not identify the project list as a detail route', () => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue(
      '/projects',
    );
    const fixture = TestBed.createComponent(AppComponent);

    expect(fixture.componentInstance.isProjectDetailPage).toBeFalse();
  });

  it('should not identify nested project paths as a detail route', () => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue(
      '/projects/sanaye3i/settings',
    );
    const fixture = TestBed.createComponent(AppComponent);

    expect(fixture.componentInstance.isProjectDetailPage).toBeFalse();
  });
});
