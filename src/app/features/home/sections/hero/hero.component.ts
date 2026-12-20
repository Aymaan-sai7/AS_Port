import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import gsap from 'gsap';
import { AppIconComponent, IconName } from '../../../../shared/icons';
import { SOCIAL_LINKS } from '../../../../core/data/social-links.data';
import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';

interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
  brandColor: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [AnimatedBackgroundComponent, AppIconComponent, NgOptimizedImage],
  templateUrl: './hero.component.html',
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('heroRoot')
  heroRootRef!: ElementRef<HTMLElement>;

  @ViewChild('heroContent')
  heroContentRef!: ElementRef<HTMLElement>;

  @ViewChild('headline')
  headlineRef!: ElementRef<HTMLElement>;

  @ViewChild('helloText')
  helloTextRef!: ElementRef<HTMLElement>;

  @ViewChild('imageWrap')
  imageWrapRef!: ElementRef<HTMLElement>;

  @ViewChild('creativeText')
  creativeTextRef!: ElementRef<HTMLElement>;

  @ViewChild('roleText')
  roleTextRef!: ElementRef<HTMLElement>;

  @ViewChild('techText')
  techTextRef!: ElementRef<HTMLElement>;

  @ViewChild('socialDock')
  socialDockRef!: ElementRef<HTMLElement>;

  @ViewChild('socialRow')
  socialRowRef!: ElementRef<HTMLElement>;

  @ViewChildren('ring')
  rings!: QueryList<ElementRef<HTMLElement>>;

  readonly socials: SocialLink[];

  readonly name = 'Ayman Said';

  readonly roleLine = 'Full-stack developer';

  readonly techLine = 'Angular · .NET Core';

  private animationContext?: gsap.Context;

  private resizeObserver?: ResizeObserver;

  private visibilityObserver?: IntersectionObserver;

  /** الأنيميشنز المستمرة (لمعة الاسم، الدواير، الطفو): بتقف لما الهيرو يخرج من الشاشة */
  private ambient: gsap.core.Animation[] = [];

  private heroVisible = true;

  constructor(private readonly zone: NgZone) {
    this.socials = SOCIAL_LINKS.map((s) => ({
      label: s.label,
      url: s.url,
      brandColor: s.brandColor,
      icon: s.icon,
    }));
  }

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => this.trackImageCenter());

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reduceMotion) {
      this.setReducedMotionState();
      return;
    }

    // GSAP برا الـ zone عشان كل frame ما يشغّل change detection
    this.zone.runOutsideAngular(() => this.pauseWhenOffscreen());
    this.zone.runOutsideAngular(() => this.runSequence());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    this.animationContext?.revert();
  }

  /**
   * بيكتب مركز الصورة الرأسي في --cy عشان الباكجروند يتمركز عليها.
   * offsetTop/offsetHeight مش بيتأثروا بـ transform بتاع GSAP
   * (متحطش relative على #heroContent).
   */
  private trackImageCenter(): void {
    const root = this.heroRootRef.nativeElement;
    const image = this.imageWrapRef.nativeElement;

    const update = () => {
      const cy = image.offsetTop + image.offsetHeight / 2;
      root.style.setProperty('--cy', `${cy}px`);
    };

    update();

    this.resizeObserver = new ResizeObserver(update);
    this.resizeObserver.observe(root);
    this.resizeObserver.observe(this.heroContentRef.nativeElement);
    this.resizeObserver.observe(image);
  }

  /** بيوقف الأنيميشنز المستمرة لما الهيرو يخرج من الشاشة ويكمّلها لما يرجع */
  private pauseWhenOffscreen(): void {
    this.visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        this.heroVisible = entry.isIntersecting;
        this.syncAmbient();
      },
      { rootMargin: '100px' },
    );

    this.visibilityObserver.observe(this.heroRootRef.nativeElement);
  }

  private syncAmbient(): void {
    this.ambient.forEach((a) => (this.heroVisible ? a.resume() : a.pause()));
  }

  private setReducedMotionState(): void {
    this.headlineRef.nativeElement.textContent = this.name;
    this.roleTextRef.nativeElement.textContent = this.roleLine;

    gsap.set(
      [
        this.helloTextRef.nativeElement,
        this.imageWrapRef.nativeElement,
        this.creativeTextRef.nativeElement,
        this.roleTextRef.nativeElement,
        this.techTextRef.nativeElement,
        this.socialDockRef.nativeElement,
        this.socialRowRef.nativeElement,
      ],
      {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        filter: 'none',
      },
    );

    gsap.set(
      this.rings.map((ring) => ring.nativeElement),
      {
        opacity: 0.18,
        scale: 1,
        rotation: 0,
      },
    );
  }

  private runSequence(): void {
    this.animationContext = gsap.context(() => {
      const nameEl = this.headlineRef.nativeElement;
      const roleEl = this.roleTextRef.nativeElement;

      const nameSpans = this.buildAnimatedWords(nameEl, this.name);

      // الـ role دايماً على سطرين: كلمة في كل سطر
      const roleSpans = this.buildAnimatedWords(roleEl, this.roleLine, true);

      const techEl = this.techTextRef.nativeElement;

      gsap.set(this.helloTextRef.nativeElement, {
        opacity: 0,
        y: 16,
      });

      gsap.set(nameSpans, {
        opacity: 0,
        y: 18,
        filter: 'blur(5px)',
      });

      gsap.set(this.imageWrapRef.nativeElement, {
        opacity: 0,
        scale: 0.94,
        y: 12,
      });

      gsap.set(this.creativeTextRef.nativeElement, {
        opacity: 0,
        y: 16,
      });

      gsap.set(roleSpans, {
        opacity: 0,
        y: 18,
        filter: 'blur(5px)',
      });

      gsap.set(techEl, {
        opacity: 0,
        y: 10,
      });

      gsap.set(this.socialDockRef.nativeElement, {
        opacity: 0,
        x: 20,
      });

      gsap.set(this.socialRowRef.nativeElement, {
        opacity: 0,
        y: 10,
      });

      const ringEls = this.rings.map((ring) => ring.nativeElement);

      gsap.set(ringEls, {
        opacity: 0,
        scale: 0.72,
        rotation: 0,
      });

      gsap
        // الهيرو بيتركّب والبريلودر لسه مغطيه، فمحتاجش delay طويل
        .timeline({
          delay: 0.3,
        })

        .to(this.helloTextRef.nativeElement, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
        })

        .to(
          nameSpans,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            clearProps: 'filter',
            duration: 0.6,
            stagger: 0.055,
            ease: 'power3.out',
          },
          '-=0.25',
        )

        .to(
          this.imageWrapRef.nativeElement,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
          },
          '-=0.3',
        )

        .to(
          this.creativeTextRef.nativeElement,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
          },
          '-=0.6',
        )

        .to(
          roleSpans,
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            clearProps: 'filter',
            duration: 0.5,
            stagger: 0.035,
            ease: 'power3.out',
          },
          '-=0.3',
        )

        .to(
          techEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          '-=0.2',
        )

        .to(
          this.socialDockRef.nativeElement,
          {
            opacity: 1,
            x: 0,
            duration: 0.55,
            ease: 'power3.out',
          },
          '-=0.25',
        )

        .to(
          this.socialRowRef.nativeElement,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
          },
          '<',
        )

        // الأنيميشنز المستمرة جوه الـ context عشان تتقفل مع revert()
        .add(() => {
          this.animationContext?.add(() => {
            const sweep = this.startBlueLightSweep(nameSpans);

            this.ambient = [
              ...(sweep ? [sweep] : []),
              ...this.startRingsPulse(),
              this.startImageFloat(this.imageWrapRef.nativeElement),
            ];

            this.syncAmbient();
          });
        });
    });
  }

  /**
   * بيقسّم النص لكلمات وحروف عشان GSAP يحرّك كل حرف.
   * alwaysStack: كل كلمة في سطر لوحدها في كل الشاشات.
   */
  private buildAnimatedWords(
    el: HTMLElement,
    text: string,
    alwaysStack = false,
  ): HTMLElement[] {
    const words = text.split(' ');
    const wordClass = alwaysStack ? 'block' : 'inline-block lg:block';

    el.innerHTML = words
      .map((word) => {
        const chars = word
          .split('')
          .map(
            (char) =>
              `<span
                class="name-char inline-block"
                style="opacity:0"
              >${char}</span>`,
          )
          .join('');

        return `<span class="name-word ${wordClass} whitespace-nowrap">${chars}</span>`;
      })
      .join(' ');

    return Array.from(el.querySelectorAll('.name-char')) as HTMLElement[];
  }

  /** لمعة زرقا بتعدّي على الاسم كل فترة */
  private startBlueLightSweep(
    spans: HTMLElement[],
  ): gsap.core.Timeline | undefined {
    if (!spans.length) {
      return undefined;
    }

    const baseColor = '#F5F5F0';
    const blueColor = '#60A5FA';

    const timeline = gsap.timeline({
      repeat: -1,
      repeatDelay: 7,
    });

    timeline
      .to(spans, {
        color: blueColor,
        duration: 0.28,
        stagger: 0.055,
        ease: 'power2.out',
      })
      .to(
        {},
        {
          duration: 0.35,
        },
      )
      .to(spans, {
        color: baseColor,
        duration: 0.55,
        stagger: 0.035,
        ease: 'power2.out',
      });

    return timeline;
  }

  /** دواير بتتوسّع ببطء ورا الصورة */
  private startRingsPulse(): gsap.core.Tween[] {
    const ringEls = this.rings.map((ring) => ring.nativeElement);

    if (!ringEls.length) {
      return [];
    }

    return ringEls.map((ring, index) => {
      const delay = index * 1.7;

      return gsap.fromTo(
        ring,
        {
          opacity: 0,
          scale: 0.72,
          rotation: index % 2 === 0 ? -4 : 4,
        },
        {
          opacity: 0.28,
          scale: 1.05,
          rotation: index % 2 === 0 ? 4 : -4,
          duration: 2.2,
          delay,
          ease: 'sine.out',
          repeat: -1,
          repeatDelay: 2.4,
          yoyo: true,
        },
      );
    });
  }

  /** طفو خفيف جداً للصورة */
  private startImageFloat(el: HTMLElement): gsap.core.Tween {
    return gsap.to(el, {
      y: -7,
      duration: 4.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }
}