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
const TAB_FRAGMENTS = new Set(['projects', 'certificates', 'skills']);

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
    this.holdAnchorAfterNavigation();
  }

  private lastUrl = '';
  private stopHoldingAnchor?: () => void;

  /**
   * الأنكور بيتحسب قبل ما الصفحة تستقر (صور وقياسات وpin). هنا بنعيد
   * المحاذاة لو الصفحة اتحركت بعده، ونبطل أول ما اليوزر يلمس الشاشة.
   */
  private holdAnchorAfterNavigation(): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        const next = this.router.parseUrl(e.urlAfterRedirects);
        const prev = this.router.parseUrl(this.lastUrl || '/');
        const path = (t: { root: { children: object } }) =>
          JSON.stringify(t.root.children);
        const isTabSync =
          !!this.lastUrl &&
          path(next) === path(prev) &&
          TAB_FRAGMENTS.has(prev.fragment ?? '') &&
          TAB_FRAGMENTS.has(next.fragment ?? '');

        this.lastUrl = e.urlAfterRedirects;

        if (next.fragment && !isTabSync) {
          this.holdAnchor(next.fragment);
        }
      });
  }

  private holdAnchor(id: string): void {
    this.stopHoldingAnchor?.();

    const root = document.documentElement;
    let lastScroll = 0;
    let userMoved = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const align = () => {
      const el = document.getElementById(id);
      if (!el || userMoved) return;

      // لسه في scroll شغال: استنى يخلص بدل ما نتخانق معاه
      if (Date.now() - lastScroll < 150) {
        schedule();
        return;
      }

      const top = el.getBoundingClientRect().top;
      if (Math.abs(top) > 4) {
        const previous = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollBy(0, top);
        root.style.scrollBehavior = previous;
      }
    };

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(align, 150);
    };

    const onScroll = () => (lastScroll = Date.now());
    const onUser = () => (userMoved = true);
    const resize = new ResizeObserver(schedule);

    resize.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      window.addEventListener(type, onUser, { passive: true });
    }
    schedule();

    const stop = () => {
      clearTimeout(timer);
      clearTimeout(limit);
      resize.disconnect();
      window.removeEventListener('scroll', onScroll);
      for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
        window.removeEventListener(type, onUser);
      }
    };
    const limit = setTimeout(stop, 2500);
    this.stopHoldingAnchor = stop;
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
      this.holdAnchor(id);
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