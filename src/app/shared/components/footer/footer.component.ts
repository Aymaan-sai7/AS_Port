import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import gsap from 'gsap';

import { SOCIAL_LINKS } from '../../../core/data/social-links.data';
import { AnimatedBackgroundComponent } from '../../animated-background/animated-background.component';

interface FooterConnect {
  label: string;
  url: string;
  external: boolean;
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, AnimatedBackgroundComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('footerRoot') footerRootRef!: ElementRef<HTMLElement>;
  @ViewChild('footerLine') footerLineRef!: ElementRef<HTMLElement>;

  private readonly zone = inject(NgZone);

  readonly year = new Date().getFullYear();

  // TODO: بدّلها باليوزر الحقيقي بتاعك
  readonly handle = '@ayman.said';

  // الأفضل تنقلهم لملف مشترك (core/data/contact.data.ts) وتستوردهم هنا وفي Contact
  readonly email = 'aymonsaid92@gmail.com';
  readonly mailtoUrl = `mailto:${this.email}`;
  readonly whatsappUrl = 'https://wa.me/201032949361';

  // GitHub + LinkedIn من الداتا المشتركة، وبعدهم الإيميل والواتساب
  readonly connect: FooterConnect[] = [
    ...SOCIAL_LINKS.filter((social) =>
      ['github', 'linkedin'].includes(social.label.toLowerCase()),
    ).map((social) => ({
      label: social.label,
      url: social.url,
      external: true,
    })),
    { label: 'Email', url: this.mailtoUrl, external: false },
    { label: 'WhatsApp', url: this.whatsappUrl, external: true },
  ];

  private observer?: IntersectionObserver;
  private context?: gsap.Context;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    // مع reduced-motion كل حاجة تفضل ظاهرة من غير أنيميشن
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const root = this.footerRootRef.nativeElement;
    const line = this.footerLineRef.nativeElement;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reveal]'),
    );

    this.zone.runOutsideAngular(() => {
      this.context = gsap.context(() => {
        gsap.set(items, { opacity: 0, y: 18 });
        gsap.set(line, { scaleX: 0, transformOrigin: 'left center' });
      });

      // IntersectionObserver بدل ScrollTrigger: بيراقب الظهور الفعلي،
      // فمش بيتأثر بأي layout shift بعد التحميل
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            return;
          }

          this.observer?.disconnect();

          this.context?.add(() => {
            gsap
              .timeline()
              .to(line, {
                scaleX: 1,
                duration: 0.75,
                ease: 'power2.inOut',
              })
              .to(
                items,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.6,
                  stagger: 0.07,
                  ease: 'power3.out',
                },
                '-=0.4',
              );
          });
        },
        { threshold: 0.1 },
      );

      this.observer.observe(root);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.context?.revert();
  }
}
