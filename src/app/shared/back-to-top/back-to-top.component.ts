import {
  ChangeDetectionStrategy,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { AppIconComponent } from '../icons';

@Component({
  selector: 'app-back-to-top',
  standalone: true,
  imports: [AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="btt"
      [class.btt--visible]="visible()"
      [attr.aria-hidden]="!visible()"
      [tabindex]="visible() ? 0 : -1"
      aria-label="Back to top"
      title="Back to top"
      (click)="scrollToTop()"
    >
      <app-icon name="arrowUp" [size]="18"></app-icon>
    </button>
  `,
  styles: [
    `
      :host {
        display: contents;
      }

      .btt {
        position: fixed;
        /* نفس right بتاع دوك السوشيال، فيتحاذوا في عمود واحد */
        right: 0.75rem;
        bottom: max(1.25rem, env(safe-area-inset-bottom));
        z-index: 40;

        display: grid;
        place-items: center;

        width: 44px;
        height: 44px;
        padding: 0;

        color: rgba(226, 232, 240, 0.75);
        background: rgba(5, 5, 6, 0.75);
        -webkit-backdrop-filter: blur(12px);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(96, 165, 250, 0.18);
        border-radius: 9999px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);

        cursor: pointer;

        opacity: 0;
        visibility: hidden;
        transform: translateY(12px) scale(0.9);

        transition:
          opacity 0.3s ease,
          transform 0.3s ease,
          visibility 0s linear 0.3s,
          color 0.25s ease,
          border-color 0.25s ease,
          background-color 0.25s ease;
      }

      .btt--visible {
        opacity: 1;
        visibility: visible;
        transform: none;
        transition-delay: 0s;
      }

      .btt--visible:hover {
        color: #93c5fd;
        background: rgba(37, 99, 235, 0.14);
        border-color: rgba(96, 165, 250, 0.45);
        transform: translateY(-3px);
      }

      .btt:focus-visible {
        outline: 2px solid rgba(96, 165, 250, 0.7);
        outline-offset: 3px;
      }

      @media (prefers-reduced-motion: reduce) {
        .btt {
          transition: none;
        }
      }
    `,
  ],
})
export class BackToTopComponent implements OnInit, OnDestroy {
  private readonly zone = inject(NgZone);

  readonly visible = signal(false);

  private ticking = false;

  private readonly onScroll = (): void => {
    if (this.ticking) {
      return;
    }

    this.ticking = true;

    requestAnimationFrame(() => {
      this.ticking = false;

      // الهيرو ارتفاعه max(100vh, 600px)، فبيظهر بعد 75% منه
      const threshold = Math.max(window.innerHeight, 600) * 0.75;
      const next = window.scrollY > threshold;

      if (next !== this.visible()) {
        this.zone.run(() => this.visible.set(next));
      }
    });
  };

  ngOnInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    // الـscroll listener برا الـzone: مفيش change detection مع كل scroll event
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      this.onScroll();
    });
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onScroll);
    }
  }

  scrollToTop(): void {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}