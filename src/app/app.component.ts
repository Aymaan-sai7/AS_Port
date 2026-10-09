import { Component, isDevMode, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavComponent } from './shared/components/nav/nav.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { BackToTopComponent } from './shared/back-to-top/back-to-top.component';
import { PreloaderComponent } from './shared/preloader/preloader.component';

const PRELOADER_KEY = 'portfolio-preloader-seen';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavComponent,
    FooterComponent,
    BackToTopComponent,
    PreloaderComponent,
  ],
  templateUrl: './app.component.html',
})
export class AppComponent {
  /** البريلودر بيظهر أول زيارة في الـsession (وفي الـdev مع كل ريفرش) */
  readonly showPreloader = signal(this.shouldShowPreloader());

  /** لو مفيش بريلودر، التطبيق جاهز من الأول */
  readonly appReady = signal(!this.showPreloader());

  constructor(private readonly router: Router) {}

  /** الشاشة لسه مغطية: ركّب الناف والهيرو دلوقتي */
  onPreloaderReady(): void {
    this.appReady.set(true);

    // لينك فيه #fragment على أول زيارة: الـoutlet ماكانش متركب وقت الـnavigation
    const id = window.location.hash.slice(1);

    if (id) {
      setTimeout(() => document.getElementById(id)?.scrollIntoView(), 0);
    }
  }

  onPreloaderFinished(): void {
    this.markSeen();

    this.appReady.set(true); // احتياطي
    this.showPreloader.set(false);
  }

  get isProjectDetailPage(): boolean {
    return /^\/projects\/[^/]+$/.test(this.router.url);
  }

  private shouldShowPreloader(): boolean {
    if (isDevMode()) {
      return true;
    }

    try {
      return sessionStorage.getItem(PRELOADER_KEY) === null;
    } catch {
      return true;
    }
  }

  private markSeen(): void {
    try {
      sessionStorage.setItem(PRELOADER_KEY, 'true');
    } catch {
      /* private mode: مش مشكلة */
    }
  }
}
