import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { TIMELINE } from '../../../../core/data/timeline.data';
import { TimelineItem } from '../../../../core/models/timeline.model';
import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';
import { AppIconComponent } from '../../../../shared/icons';

gsap.registerPlugin(ScrollTrigger);

interface PendingHeightAnim {
  index: number;
  fromHeight: number;
  opening: boolean;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [AnimatedBackgroundComponent, AppIconComponent],
  templateUrl: './timeline.component.html',
})
export class TimelineComponent implements AfterViewInit, OnDestroy {
  @ViewChild('sectionRoot')
  sectionRootRef!: ElementRef<HTMLElement>;

  @ViewChild('connectorLine')
  connectorLineRef?: ElementRef<HTMLElement>;

  @ViewChild('heading')
  headingRef!: ElementRef<HTMLElement>;

  @ViewChild('nowCard')
  nowCardRef?: ElementRef<HTMLElement>;

  @ViewChildren('card')
  cards!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('cardBody')
  cardBodies!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('wipeOverlay')
  wipeOverlays!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('node')
  nodes!: QueryList<ElementRef<HTMLElement>>;

  readonly items: TimelineItem[] = TIMELINE;

  expandedIndex: number | null = null;

  private readonly zone = inject(NgZone);

  private triggers: ScrollTrigger[] = [];
  private revealObservers: IntersectionObserver[] = [];
  private layoutObserver?: ResizeObserver;
  private refreshTimer?: ReturnType<typeof setTimeout>;
  private timelines: gsap.core.Timeline[] = [];

  private reduceMotion = false;
  private readonly isPhone = window.matchMedia('(max-width: 767px)').matches;
  private pendingHeightAnim: PendingHeightAnim | null = null;
  private isAnimating = false;
  private initialized = false;

  formatStep(index: number): string {
    return (index + 1).toString().padStart(2, '0');
  }

  async ngAfterViewInit(): Promise<void> {
    this.initialized = true;
    this.reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (this.reduceMotion) {
      this.setReducedMotionState();
      return;
    }

    // Outside Angular so scroll events don't trigger change detection.
    this.zone.runOutsideAngular(() => {
      this.initHeading();
      this.initCardInitialState();
      this.initCardEntrance();
      this.initConnectorLine();
      this.initNodeAnimations();
      this.initCardHover();
      this.initNowCard();

      ScrollTrigger.refresh();
      this.refreshOnLayoutChange();
    });
  }

  /** Re-measure trigger positions when page height changes (fonts, images, tabs). */
  private refreshOnLayoutChange(): void {
    this.layoutObserver = new ResizeObserver(() => {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = setTimeout(() => this.refreshKeepingScroll(), 400);
    });

    this.layoutObserver.observe(document.body);
  }

  /** refresh() بيرجّع الـ scroll لفوق مؤقتًا، ومع scroll-behavior: smooth ممكن ما يرجعش. */
  private refreshKeepingScroll(): void {
    const root = document.documentElement;
    const y = window.scrollY;

    root.style.scrollBehavior = 'auto';
    ScrollTrigger.refresh();

    if (Math.abs(window.scrollY - y) > 2) {
      window.scrollTo(0, y);
    }

    root.style.removeProperty('scroll-behavior');
  }

  /** One-shot reveal driven by IntersectionObserver, so it can't go stale like cached scroll positions. */
  private revealOnce(
    el: HTMLElement,
    bottomOffsetPercent: number,
    play: () => void,
  ): void {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();
        play();
      },
      { rootMargin: `0px 0px -${bottomOffsetPercent}% 0px` },
    );

    observer.observe(el);
    this.revealObservers.push(observer);
  }

  ngOnDestroy(): void {
    clearTimeout(this.refreshTimer);
    this.layoutObserver?.disconnect();
    this.revealObservers.forEach((observer) => observer.disconnect());
    this.triggers.forEach((trigger) => trigger.kill());

    this.timelines.forEach((timeline) => timeline.kill());

    gsap.killTweensOf([
      ...this.cards.map((card) => card.nativeElement),
      ...this.nodes.map((node) => node.nativeElement),
    ]);
  }

  toggleCard(index: number): void {
    if (this.isAnimating || !this.initialized) return;

    const cardEl = this.cards.get(index)?.nativeElement;
    const wipeEl = this.wipeOverlays.get(index)?.nativeElement;

    if (!cardEl || !wipeEl) return;

    if (this.reduceMotion) {
      this.expandedIndex = this.expandedIndex === index ? null : index;

      return;
    }

    this.isAnimating = true;

    const opening = this.expandedIndex !== index;
    const fromHeight = cardEl.offsetHeight;
    this.prepareCardExit(index);

    gsap.set(wipeEl, {
      scaleY: 0,
      transformOrigin: 'top',
    });

    gsap.to(wipeEl, {
      scaleY: 1,
      duration: 0.18,
      ease: 'power3.inOut',
      onComplete: () => {
        this.pendingHeightAnim = {
          index,
          fromHeight,
          opening,
        };

        this.zone.run(() => {
          this.expandedIndex = opening ? index : null;
        });

        requestAnimationFrame(() => this.finishCardTransition());
      },
    });
  }

  private finishCardTransition(): void {
    if (!this.pendingHeightAnim) return;

    const { index, fromHeight, opening } = this.pendingHeightAnim;

    this.pendingHeightAnim = null;

    const cardEl = this.cards.get(index)?.nativeElement;
    const bodyEl = this.cardBodies.get(index)?.nativeElement;
    const wipeEl = this.wipeOverlays.get(index)?.nativeElement;

    if (!cardEl || !bodyEl || !wipeEl) {
      this.isAnimating = false;
      return;
    }

    const targetHeight = cardEl.offsetHeight;

    gsap.set(cardEl, {
      height: fromHeight,
      overflow: 'hidden',
    });

    gsap.set(bodyEl, {
      opacity: 0,
      y: opening ? 14 : -8,
    });

    const revealElements = Array.from(
      bodyEl.querySelectorAll('[data-reveal]'),
    ) as HTMLElement[];

    gsap.set(revealElements, {
      opacity: 0,
      y: 14,
    });

    gsap.set(wipeEl, {
      scaleY: 1,
      transformOrigin: 'top',
    });

    const tl = gsap.timeline({
      onComplete: () => {
        cardEl.style.height = 'auto';
        cardEl.style.overflow = '';

        this.isAnimating = false;

        this.animateLogo(index);
      },
    });

    this.timelines.push(tl);

    tl.to(
      cardEl,
      {
        height: targetHeight,
        duration: 0.34,
        ease: 'power3.inOut',
      },
      0,
    );

    tl.to(
      bodyEl,
      {
        opacity: 1,
        y: 0,
        duration: 0.2,
        ease: 'power2.out',
      },
      0.04,
    );

    tl.to(
      revealElements,
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        stagger: 0.025,
        ease: 'power2.out',
      },
      0.08,
    );

    tl.to(
      wipeEl,
      {
        scaleY: 0,
        duration: 0.2,
        ease: 'power3.inOut',
        transformOrigin: 'bottom',
      },
      0.08,
    );
  }

  private prepareCardExit(index: number): void {
    const bodyEl = this.cardBodies.get(index)?.nativeElement;

    if (!bodyEl) return;

    const elements = Array.from(
      bodyEl.querySelectorAll('[data-reveal]'),
    ) as HTMLElement[];

    gsap.to([bodyEl, ...elements], {
      opacity: 0,
      y: -6,
      duration: 0.12,
      stagger: 0.015,
      ease: 'power2.in',
    });
  }

  private initHeading(): void {
    const heading = this.headingRef.nativeElement;
    const children = Array.from(heading.children) as HTMLElement[];

    gsap.set(children, {
      opacity: 0,
      y: 25,
      filter: 'blur(7px)',
    });

    this.revealOnce(this.sectionRootRef.nativeElement, 18, () => {
      const tl = gsap.timeline();

      this.timelines.push(tl);

      tl.to(children, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        clearProps: 'filter',
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
      });
    });
  }

  private initCardInitialState(): void {
    const cards = this.cards.map((card) => card.nativeElement);

    // Blurring many large cards at once is costly on phones; fade + slide only there.
    gsap.set(cards, {
      opacity: 0,
      y: 55,
      scale: 0.97,
      ...(this.isPhone ? {} : { filter: 'blur(5px)' }),
    });
  }

  private initCardEntrance(): void {
    const cards = this.cards.map((card) => card.nativeElement);

    this.revealOnce(this.sectionRootRef.nativeElement, 28, () => {
      const tl = gsap.timeline();

      this.timelines.push(tl);

      tl.to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        ...(this.isPhone ? {} : { filter: 'blur(0px)', clearProps: 'filter' }),
        duration: 0.7,
        stagger: 0.11,
        ease: 'power3.out',
      });
    });
  }

  private initConnectorLine(): void {
    const line = this.connectorLineRef?.nativeElement;

    if (!line) return;

    const trigger = ScrollTrigger.create({
      trigger: this.sectionRootRef.nativeElement,
      start: 'top 65%',
      end: 'bottom 75%',
      scrub: 0.7,
      onUpdate: (self) => {
        gsap.set(line, {
          scaleY: self.progress,
        });
      },
    });

    this.triggers.push(trigger);
  }

  private initNodeAnimations(): void {
    const nodes = this.nodes.map((node) => node.nativeElement);

    nodes.forEach((node, index) => {
      const inner = node.querySelector('span') as HTMLElement | null;

      gsap.set(node, {
        scale: 0.7,
        opacity: 0.5,
      });

      if (inner) {
        gsap.set(inner, {
          scale: 0.7,
        });
      }

      const trigger = ScrollTrigger.create({
        trigger: this.cards.get(index)?.nativeElement,
        start: 'top 65%',
        end: 'bottom 40%',
        onEnter: () => this.activateNode(node, inner),
        onEnterBack: () => this.activateNode(node, inner),
        onLeave: () => this.deactivateNode(node, inner),
        onLeaveBack: () => this.deactivateNode(node, inner),
      });

      this.triggers.push(trigger);
    });
  }

  private activateNode(node: HTMLElement, inner: HTMLElement | null): void {
    gsap.to(node, {
      scale: 1.15,
      opacity: 1,
      duration: 0.35,
      ease: 'back.out(2)',
    });

    gsap.to(node, {
      borderColor: '#1D4ED8',
      boxShadow:
        '0 0 0 5px rgba(29,78,216,0.08), 0 0 22px rgba(29,78,216,0.35)',
      duration: 0.35,
    });

    if (inner) {
      gsap.to(inner, {
        scale: 1.2,
        backgroundColor: '#1D4ED8',
        duration: 0.35,
        ease: 'power2.out',
      });
    }
  }

  private deactivateNode(node: HTMLElement, inner: HTMLElement | null): void {
    gsap.to(node, {
      scale: 0.9,
      opacity: 0.55,
      borderColor: 'rgba(237,233,227,0.2)',
      boxShadow: 'none',
      duration: 0.3,
      ease: 'power2.out',
    });

    if (inner) {
      gsap.to(inner, {
        scale: 0.8,
        backgroundColor: 'rgba(237,233,227,0.2)',
        duration: 0.3,
      });
    }
  }

  private initCardHover(): void {
    this.cards.forEach((cardRef) => {
      const card = cardRef.nativeElement;

      const visual = card.querySelector('.journey-card') as HTMLElement | null;

      const logo = card.querySelector('[data-logo]') as HTMLElement | null;

      const arrow = card.querySelector('[data-arrow]') as HTMLElement | null;

      const glow = card.querySelector('.card-glow') as HTMLElement | null;

      const number = card.querySelector(
        '.font-display.font-bold.leading-none',
      ) as HTMLElement | null;

      if (!visual) return;

      const enter = () => {
        gsap.to(visual, {
          y: -5,
          duration: 0.4,
          ease: 'power3.out',
        });

        if (logo) {
          gsap.to(logo, {
            y: -3,
            scale: 1.04,
            rotation: -1,
            duration: 0.45,
            ease: 'power3.out',
          });
        }

        if (arrow) {
          gsap.to(arrow, {
            x: 4,
            scale: 1.05,
            duration: 0.35,
            ease: 'power2.out',
          });
        }

        if (glow) {
          gsap.to(glow, {
            opacity: 1,
            scale: 1.1,
            duration: 0.6,
            ease: 'power2.out',
          });
        }

        if (number) {
          gsap.to(number, {
            x: -8,
            y: -5,
            rotation: -2,
            duration: 0.6,
            ease: 'power2.out',
          });
        }
      };

      const leave = () => {
        gsap.to(visual, {
          y: 0,
          duration: 0.5,
          ease: 'power3.out',
        });

        if (logo) {
          gsap.to(logo, {
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.5,
            ease: 'power3.out',
          });
        }

        if (arrow) {
          gsap.to(arrow, {
            x: 0,
            scale: 1,
            duration: 0.4,
            ease: 'power2.out',
          });
        }

        if (glow) {
          gsap.to(glow, {
            opacity: 0,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out',
          });
        }

        if (number) {
          gsap.to(number, {
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.6,
            ease: 'power2.out',
          });
        }
      };

      card.addEventListener('mouseenter', enter);
      card.addEventListener('mouseleave', leave);

      // Tiny parallax on the step number; skipped on phones to save scroll work.
      if (!this.isPhone) {
        this.triggers.push(
          ScrollTrigger.create({
            trigger: card,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              if (self.isActive) {
                gsap.set(number ?? [], {
                  y: self.progress * -10,
                });
              }
            },
          }),
        );
      }
    });
  }

  private initNowCard(): void {
    const card = this.nowCardRef?.nativeElement;

    if (!card) return;

    gsap.set(card, {
      opacity: 0,
      y: 35,
      scale: 0.97,
    });

    this.revealOnce(card, 18, () => {
      gsap.to(card, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: 'power3.out',
      });
    });
  }

  private animateLogo(index: number): void {
    const card = this.cards.get(index)?.nativeElement;

    if (!card) return;

    const logo = card.querySelector('[data-logo]') as HTMLElement | null;

    if (!logo) return;

    gsap.fromTo(
      logo,
      {
        scale: 0.92,
        rotation: -3,
      },
      {
        scale: 1,
        rotation: 0,
        duration: 0.5,
        ease: 'back.out(1.8)',
      },
    );
  }

  private setReducedMotionState(): void {
    const cards = this.cards.map((card) => card.nativeElement);

    const line = this.connectorLineRef?.nativeElement;
    const nowCard = this.nowCardRef?.nativeElement;

    gsap.set(cards, {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'none',
    });

    if (line) {
      gsap.set(line, {
        scaleY: 1,
      });
    }

    if (nowCard) {
      gsap.set(nowCard, {
        opacity: 1,
        y: 0,
        scale: 1,
      });
    }
  }
}
