import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';

export type BackgroundVariant =
  | 'hero'
  | 'about'
  | 'projects'
  | 'certificates'
  | 'skills'
  | 'contact'
  | 'timeline'
  | 'footer'
  | 'build';

@Component({
  selector: 'app-animated-background',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './animated-background.component.html',
  styleUrl: './animated-background.component.css',
  host: { '[attr.data-variant]': 'variant' },
})
export class AnimatedBackgroundComponent implements AfterViewInit, OnDestroy {
  @Input() variant: BackgroundVariant = 'hero';

  @ViewChild('backgroundRoot', { static: true })
  backgroundRoot!: ElementRef<HTMLElement>;

  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private travelerAnimations: Animation[] = [];

  // hero
  readonly stars = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 37 + 11) % 96 + 2,
    y: (i * 53 + 7) % 88 + 4,
    d: (i * 0.9) % 5,
  }));

  // about
  readonly waves = Array.from({ length: 7 }, (_, i) => {
    const y = 90 + i * 85;
    return {
      d: `M-100 ${y} C 150 ${y - 70}, 420 ${y + 70}, 700 ${y} S 1050 ${y - 60}, 1300 ${y + 10}`,
      o: (0.12 + (i % 3) * 0.07).toFixed(2),
    };
  });

  // skills
  readonly cells = Array.from({ length: 30 }, (_, i) => ({
    c: (i * 7 + 3) % 44,
    r: (i * 5 + 2) % 20,
    d: ((i * 1.3) % 6).toFixed(1),
    t: (3 + (i % 4) * 0.9).toFixed(1),
  }));

  // timeline
  readonly travelers = [
    { p: 'a', dur: 14, off: 0 },
    { p: 'a', dur: 14, off: 7 },
    { p: 'a', dur: 22, off: 15 },
    { p: 'b', dur: 18, off: 3 },
    { p: 'b', dur: 18, off: 12 },
  ];

  // footer
  readonly sparks = Array.from({ length: 8 }, (_, i) => ({
    x: (i * 13 + 9) % 90 + 5,
    d: ((i * 1.7) % 6).toFixed(1),
    t: (6 + (i % 4) * 1.5).toFixed(1),
  }));

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = this.backgroundRoot.nativeElement;

    this.zone.runOutsideAngular(() => {
      if (this.variant === 'timeline') this.setupTravelers(root);

      // يوقف كل الأنيميشن (CSS + WAAPI) لما السكشن يبقى برا الشاشة
      this.observer = new IntersectionObserver(
        ([entry]) => {
          root
            .getAnimations({ subtree: true })
            .forEach((a) => (entry.isIntersecting ? a.play() : a.pause()));
        },
        { rootMargin: '150px' },
      );
      this.observer.observe(root);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();

    // Infinite WAAPI animations keep a removed DOM tree alive (and running) unless cancelled.
    this.travelerAnimations.forEach((animation) => animation.cancel());
    this.travelerAnimations = [];
  }

  // النقط بتمشي على مسار الخيوط نفسه: بناخد عينات من المسار مرة واحدة
  // والمتصفح بيشغّلها بعد كده بدون JS في كل frame
  private setupTravelers(root: HTMLElement): void {
    const N = 80;

    root.querySelectorAll<SVGGElement>('.traveler').forEach((el) => {
      const path = root.querySelector<SVGPathElement>(`.helix-${el.dataset['path']}`);
      if (!path) return;

      const len = path.getTotalLength();
      const frames: Keyframe[] = Array.from({ length: N + 1 }, (_, i) => {
        const p = path.getPointAtLength((i / N) * len);
        return {
          transform: `translate(${p.x}px, ${p.y}px)`,
          opacity: i < 4 || i > N - 4 ? 0 : 1,
        };
      });

      const animation = el.animate(frames, {
        duration: Number(el.dataset['dur']) * 1000,
        delay: -Number(el.dataset['off']) * 1000,
        iterations: Infinity,
        easing: 'linear',
      });

      this.travelerAnimations.push(animation);
    });
  }
}
