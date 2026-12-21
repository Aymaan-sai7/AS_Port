import { Component, isDevMode, signal } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, take } from 'rxjs';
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
  /** البريلودر بيظهر أول زيارة في الـ session (وفي الـ dev مع كل ريفرش) */
  readonly showPreloader = signal(this.shouldShowPreloader());

  /** لو مفيش بريلودر، التطبيق جاهز من الأول */
  readonly appReady = signal(!this.showPreloader());

  /**
   * بتبقى true بعد أول navigation. الصفحة بتتحمل lazy، فمن غير ده الفوتر
   * بيظهر لوحده في الأول ويتزقّ لتحت لما الهيرو يوصل.
   */
  readonly routeReady = signal(false);

  constructor(private readonly router: Router) {
    this.router.events
      .pipe(
        filter(
          (event) =>
            event instanceof NavigationEnd ||
            event instanceof NavigationCancel ||
            event instanceof NavigationError,
        ),
        take(1),
      )
      .subscribe(() => this.routeReady.set(true));

    this.keepPageChangesInstant();
  }

  /**
   * html فيه scroll-behavior: smooth. من غير ده الراوتر بيعمل scroll متحرك طويل
   * لما تفتح مشروع أو ترجع منه. التنقل جوه نفس الصفحة (anchors) يفضل smooth.
   */
  private keepPageChangesInstant(): void {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;

    this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe((event) => {
        const path = (url: string) => url.split(/[?#]/)[0];
        const crossPage =
          event.navigationTrigger === 'popstate' ||
          path(event.url) !== path(this.router.url);

        if (!crossPage) return;

        clearTimeout(timer);
        root.style.scrollBehavior = 'auto';
        timer = setTimeout(() => root.style.removeProperty('scroll-behavior'), 800);
      });
  }

  /** الشاشة لسه مغطية: ركّب الناف والهيرو دلوقتي */
  onPreloaderReady(): void {
    this.appReady.set(true);

    // لينك فيه #fragment: الـ outlet ماكانش متركب وقت الـ navigation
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
