import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import gsap from 'gsap';
import emailjs from '@emailjs/browser';

import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';
import { AppIconComponent } from '../../../../shared/icons';

type ChannelId = 'email' | 'phone' | 'location';

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, AnimatedBackgroundComponent, AppIconComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly EMAILJS_SERVICE_ID = 'service_4crghx3';
  private readonly EMAILJS_TEMPLATE_ID = 'template_z9x62n8';
  private readonly EMAILJS_PUBLIC_KEY = 'wF9TBO9ShRwsICIAq';

  readonly email = 'aymonsaid92@gmail.com';
  readonly phoneDisplay = '01032949361';

  private readonly whatsappNumber = '201032949361';

  get whatsappLink(): string {
    return `https://wa.me/${this.whatsappNumber}`;
  }

  get mailtoLink(): string {
    return `mailto:${this.email}`;
  }

  @ViewChild('sectionRoot')
  sectionRootRef!: ElementRef<HTMLElement>;

  @ViewChild('headerBlock')
  headerBlockRef!: ElementRef<HTMLElement>;

  @ViewChild('tabsBlock')
  tabsBlockRef!: ElementRef<HTMLElement>;

  @ViewChild('activeIndicator')
  activeIndicatorRef!: ElementRef<HTMLElement>;

  @ViewChild('channelPanel')
  channelPanelRef?: ElementRef<HTMLElement>;

  @ViewChild('envelopeWrap')
  envelopeWrapRef!: ElementRef<HTMLElement>;

  @ViewChild('envelopeForm')
  envelopeFormRef!: ElementRef<HTMLElement>;

  @ViewChild('successPanel')
  successPanelRef!: ElementRef<HTMLElement>;

  @ViewChild('flyingPlane')
  flyingPlaneRef!: ElementRef<HTMLElement>;

  @ViewChild('planeIcon')
  planeIconRef!: ElementRef<HTMLElement>;

  @ViewChildren('channelTabBtn')
  channelTabBtns!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('tabIcon')
  tabIcons!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('formField')
  formFields!: QueryList<ElementRef<HTMLElement>>;

  readonly channels: { id: ChannelId; label: string }[] = [
    {
      id: 'email',
      label: 'Email',
    },
    {
      id: 'phone',
      label: 'Phone',
    },
    {
      id: 'location',
      label: 'Location',
    },
  ];

  readonly sparkIndices = [0, 1, 2, 3, 4, 5];

  activeChannel: ChannelId = 'email';

  localTime = '';

  formData: ContactFormData = {
    name: '',
    email: '',
    message: '',
  };

  sending = false;
  errorMessage = '';

  private readonly DRAFT_KEY = 'contact-draft';

  private clockTimer?: ReturnType<typeof setInterval>;

  private tabsIdleTicker?: (time: number) => void;

  private observer?: IntersectionObserver;

  private hasAnimated = false;

  private reducedMotion = false;

  private entranceTimeline?: gsap.core.Timeline;

  private channelTimeline?: gsap.core.Timeline;

  ngOnInit(): void {
    emailjs.init({
      publicKey: this.EMAILJS_PUBLIC_KEY,
    });

    this.loadDraft();
    this.startClock();
  }

  ngAfterViewInit(): void {
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    requestAnimationFrame(() => {
      this.positionIndicator(0, false);
    });

    if (this.reducedMotion) {
      this.setReducedMotionState();
      return;
    }

    this.startTabsIdleMotion();

    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;

          this.runEntrance();

          this.observer?.disconnect();
        }
      },
      {
        threshold: 0.2,
      },
    );

    this.observer.observe(this.sectionRootRef.nativeElement);
  }

  ngOnDestroy(): void {
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
    }

    if (this.tabsIdleTicker) {
      gsap.ticker.remove(this.tabsIdleTicker);
    }

    this.observer?.disconnect();

    this.entranceTimeline?.kill();
    this.channelTimeline?.kill();

    gsap.killTweensOf(
      this.channelTabBtns
        ?.toArray()
        .map((item) => item.nativeElement) ?? [],
    );

    gsap.killTweensOf(
      this.tabIcons
        ?.toArray()
        .map((item) => item.nativeElement) ?? [],
    );

    if (this.flyingPlaneRef) {
      gsap.killTweensOf(this.flyingPlaneRef.nativeElement);
    }
  }

  private setReducedMotionState(): void {
    const elements = [
      this.headerBlockRef.nativeElement,
      this.tabsBlockRef.nativeElement,
      this.envelopeWrapRef.nativeElement,
    ];

    gsap.set(elements, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      filter: 'none',
    });

    gsap.set(
      this.channelTabBtns
        .toArray()
        .map((item) => item.nativeElement),
      {
        opacity: 1,
        scale: 1,
        y: 0,
      },
    );
  }

  private runEntrance(): void {
    const tabButtons = this.channelTabBtns
      .toArray()
      .map((item) => item.nativeElement);

    const fields = this.formFields
      .toArray()
      .map((item) => item.nativeElement);

    gsap.set(this.headerBlockRef.nativeElement, {
      opacity: 0,
      y: -18,
    });

    gsap.set(this.tabsBlockRef.nativeElement, {
      opacity: 0,
      x: -28,
    });

    gsap.set(this.envelopeWrapRef.nativeElement, {
      opacity: 0,
      x: 28,
    });

    gsap.set(tabButtons, {
      opacity: 0,
      y: 12,
      scale: 0.94,
    });

    gsap.set(fields, {
      opacity: 0,
      y: 10,
    });

    this.entranceTimeline = gsap.timeline({
      delay: 0.05,
    });

    this.entranceTimeline
      .to(this.headerBlockRef.nativeElement, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: 'power3.out',
      })
      .to(
        this.tabsBlockRef.nativeElement,
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        '-=0.25',
      )
      .to(
        tabButtons,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          stagger: 0.07,
          ease: 'power2.out',
        },
        '-=0.25',
      )
      .to(
        this.envelopeWrapRef.nativeElement,
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        '-=0.3',
      )
      .to(
        fields,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.06,
          ease: 'power2.out',
        },
        '-=0.25',
      );
  }

  private startTabsIdleMotion(): void {
    if (this.reducedMotion) {
      return;
    }

    const icons = this.tabIcons
      .toArray()
      .map((item) => item.nativeElement);

    if (!icons.length) {
      return;
    }

    this.tabsIdleTicker = (time: number) => {
      icons.forEach((icon, index) => {
        const phase = index * 1.35;

        gsap.set(icon, {
          y: Math.sin(time * 1.05 + phase) * 2,
        });
      });
    };

    gsap.ticker.add(this.tabsIdleTicker);
  }

  private positionIndicator(
    index: number,
    animate: boolean,
  ): void {
    const button =
      this.channelTabBtns?.toArray()[index]?.nativeElement;

    const indicator = this.activeIndicatorRef?.nativeElement;

    if (!button || !indicator) {
      return;
    }

    const values = {
      x: button.offsetLeft,
      width: button.offsetWidth,
    };

    if (animate && !this.reducedMotion) {
      gsap.to(indicator, {
        ...values,
        duration: 0.45,
        ease: 'power3.out',
      });
    } else {
      gsap.set(indicator, values);
    }
  }

  setChannel(id: ChannelId, index: number): void {
    const buttons = this.channelTabBtns.toArray();

    const button = buttons[index]?.nativeElement;

    if (button && !this.reducedMotion) {
      gsap.fromTo(
        button,
        {
          scale: 0.96,
        },
        {
          scale: 1,
          duration: 0.3,
          ease: 'back.out(2)',
        },
      );
    }

    if (this.activeChannel === id) {
      return;
    }

    this.activeChannel = id;

    this.positionIndicator(index, true);

    requestAnimationFrame(() => {
      const panel = this.channelPanelRef?.nativeElement;

      if (!panel || this.reducedMotion) {
        return;
      }

      this.channelTimeline?.kill();

      this.channelTimeline = gsap.timeline();

      this.channelTimeline.fromTo(
        panel,
        {
          opacity: 0,
          y: 10,
          filter: 'blur(3px)',
        },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.35,
          ease: 'power3.out',
        },
      );
    });
  }

  onTabEnter(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    gsap.to(element, {
      y: -3,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  onTabLeave(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    gsap.to(element, {
      y: 0,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  onFieldFocus(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    gsap.to(element, {
      y: -2,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  onFieldBlur(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    gsap.to(element, {
      y: 0,
      duration: 0.25,
      ease: 'power2.out',
    });
  }

  saveDraft(): void {
    try {
      sessionStorage.setItem(
        this.DRAFT_KEY,
        JSON.stringify(this.formData),
      );
    } catch {
      // Draft persistence is optional.
    }
  }

  private loadDraft(): void {
    try {
      const sessionDraft =
        sessionStorage.getItem(this.DRAFT_KEY);

      const legacyDraft =
        localStorage.getItem(this.DRAFT_KEY);

      const raw = sessionDraft ?? legacyDraft;

      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw);

      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.name === 'string' &&
        typeof parsed.email === 'string' &&
        typeof parsed.message === 'string'
      ) {
        this.formData = parsed;

        if (!sessionDraft && legacyDraft) {
          sessionStorage.setItem(
            this.DRAFT_KEY,
            legacyDraft,
          );
        }
      }

      localStorage.removeItem(this.DRAFT_KEY);
    } catch {
      // Draft persistence is optional.
    }
  }

  private clearDraft(): void {
    try {
      sessionStorage.removeItem(this.DRAFT_KEY);
      localStorage.removeItem(this.DRAFT_KEY);
    } catch {
      // Draft persistence is optional.
    }
  }

  private startClock(): void {
    const update = () => {
      this.localTime = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Africa/Cairo',
      }).format(new Date());
    };

    update();

    this.clockTimer = setInterval(update, 30_000);
  }

  async onSubmit(): Promise<void> {
    if (
      !this.formData.name.trim() ||
      !this.formData.email.trim() ||
      !this.formData.message.trim()
    ) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    this.errorMessage = '';
    this.sending = true;

    if (!this.reducedMotion) {
      this.launchPlane();
    }

    try {
      await emailjs.send(
        this.EMAILJS_SERVICE_ID,
        this.EMAILJS_TEMPLATE_ID,
        {
          from_name: this.formData.name,
          from_email: this.formData.email,
          message: this.formData.message,
        },
      );

      this.onSendSuccess();
    } catch {
      this.sending = false;

      this.errorMessage =
        'Something went wrong — please try again, or email me directly.';

      gsap.set(this.flyingPlaneRef.nativeElement, {
        opacity: 0,
      });

      gsap.set(this.planeIconRef.nativeElement, {
        opacity: 1,
      });
    }
  }

  private launchPlane(): void {
    const origin = this.planeIconRef.nativeElement;

    const plane = this.flyingPlaneRef.nativeElement;

    const rect = origin.getBoundingClientRect();

    gsap.killTweensOf(plane);

    gsap.set(origin, {
      opacity: 0,
    });

    gsap.set(plane, {
      left: rect.left,
      top: rect.top,
      x: 0,
      y: 0,
      rotate: -10,
      scale: 1,
      opacity: 1,
    });

    gsap
      .timeline()
      .to(plane, {
        x: 70,
        y: -50,
        rotate: -22,
        duration: 0.35,
        ease: 'power1.out',
      })
      .to(plane, {
        x: 320,
        y: -200,
        rotate: -14,
        scale: 0.5,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.in',
      });
  }

  private onSendSuccess(): void {
    this.clearDraft();

    const wrapper = this.envelopeWrapRef.nativeElement;
    const form = this.envelopeFormRef.nativeElement;
    const success = this.successPanelRef.nativeElement;

    wrapper.style.minHeight = `${form.offsetHeight}px`;

    const finish = () => {
      this.sending = false;

      this.formData = {
        name: '',
        email: '',
        message: '',
      };

      gsap.set(this.planeIconRef.nativeElement, {
        opacity: 1,
      });
    };

    if (this.reducedMotion) {
      form.style.display = 'none';

      gsap.set(success, {
        opacity: 1,
        pointerEvents: 'auto',
      });

      finish();

      return;
    }

    gsap
      .timeline()
      .to(form, {
        opacity: 0,
        y: -10,
        duration: 0.35,
        ease: 'power2.out',
      })
      .set(form, {
        display: 'none',
      })
      .to(success, {
        opacity: 1,
        pointerEvents: 'auto',
        duration: 0.35,
        ease: 'power2.out',
      })
      .add(() => this.playSuccessCelebration())
      .add(finish);
  }

  private playSuccessCelebration(): void {
    const success = this.successPanelRef.nativeElement;

    const circle = success.querySelector(
      '[data-success-circle]',
    ) as HTMLElement | null;

    const check = success.querySelector(
      '[data-success-check]',
    ) as SVGPathElement | null;

    const heading = success.querySelector(
      '[data-success-heading]',
    ) as HTMLElement | null;

    const text = success.querySelector(
      '[data-success-text]',
    ) as HTMLElement | null;

    const sparks = Array.from(
      success.querySelectorAll('[data-success-spark]'),
    ) as HTMLElement[];

    if (circle) {
      gsap.set(circle, {
        scale: 0,
      });
    }

    if (heading) {
      gsap.set(heading, {
        opacity: 0,
        y: 10,
      });
    }

    if (text) {
      gsap.set(text, {
        opacity: 0,
        y: 10,
      });
    }

    if (sparks.length) {
      gsap.set(sparks, {
        opacity: 0,
        scale: 0,
        x: 0,
        y: 0,
      });
    }

    let checkLength = 0;

    if (check) {
      checkLength = check.getTotalLength();

      gsap.set(check, {
        strokeDasharray: checkLength,
        strokeDashoffset: checkLength,
      });
    }

    const timeline = gsap.timeline();

    if (circle) {
      timeline.to(circle, {
        scale: 1,
        duration: 0.45,
        ease: 'back.out(2.4)',
      });
    }

    if (check) {
      timeline.to(
        check,
        {
          strokeDashoffset: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.15',
      );
    }

    if (sparks.length) {
      timeline
        .to(
          sparks,
          {
            opacity: 1,
            scale: 1,
            x: (index: number) =>
              Math.cos(
                (index / sparks.length) * Math.PI * 2,
              ) * 34,
            y: (index: number) =>
              Math.sin(
                (index / sparks.length) * Math.PI * 2,
              ) * 34,
            duration: 0.4,
            stagger: 0.03,
            ease: 'power2.out',
          },
          '-=0.25',
        )
        .to(
          sparks,
          {
            opacity: 0,
            duration: 0.35,
          },
          '-=0.05',
        );
    }

    if (heading) {
      timeline.to(
        heading,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.45',
      );
    }

    if (text) {
      timeline.to(
        text,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.2',
      );
    }
  }
}
