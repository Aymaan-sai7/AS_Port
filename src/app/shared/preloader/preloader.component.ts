import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  NgZone,
  OnDestroy,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import gsap from 'gsap';

/** 1 = حوالي 5 ثواني، 2 = حوالي 2.5 ثانية. الرقم الأعلى أسرع */
const SPEED = 2;

/** نفس src صورة الهيرو، بتتحمل مسبقاً */
const HERO_IMAGE = 'portfolio2.webp';

/** أقصى وقت بنستناه للخطوط وصورة الهيرو */
const MAX_ASSET_WAIT_MS = 2500;

@Component({
  selector: 'app-preloader',
  standalone: true,
  templateUrl: './preloader.component.html',
  styleUrl: './preloader.component.css',
})
export class PreloaderComponent implements AfterViewInit, OnDestroy {
  /** التطبيق يتركّب دلوقتي (الشاشة لسه مغطية) */
  @Output() ready = new EventEmitter<void>();

  /** البريلودر خلص ويتشال */
  @Output() finished = new EventEmitter<void>();

  readonly nameLetters = Array.from('AYMAN SAID');

  @ViewChild('preloader') preloaderRef!: ElementRef<HTMLElement>;
  @ViewChild('logoWrap') logoWrapRef!: ElementRef<HTMLElement>;
  @ViewChild('logoImg') logoImgRef!: ElementRef<HTMLImageElement>;
  @ViewChild('nameWrap') nameWrapRef!: ElementRef<HTMLElement>;
  @ViewChild('scan') scanRef!: ElementRef<HTMLElement>;
  @ViewChild('techs') techsRef!: ElementRef<HTMLElement>;
  @ViewChild('status') statusRef!: ElementRef<HTMLElement>;
  @ViewChild('counter') counterRef!: ElementRef<HTMLElement>;
  @ViewChild('progress') progressRef!: ElementRef<HTMLElement>;
  @ViewChild('progressBar') progressBarRef!: ElementRef<HTMLElement>;
  @ViewChild('exitLine') exitLineRef!: ElementRef<HTMLElement>;
  @ViewChild('skipBtn') skipRef!: ElementRef<HTMLElement>;

  private readonly zone = inject(NgZone);

  private intro?: gsap.core.Timeline;
  private exitTimeline?: gsap.core.Timeline;

  private assetsReady: Promise<void> = Promise.resolve();

  private readonly progressState = { value: 0 };

  private exiting = false;
  private completed = false;
  private readyEmitted = false;
  private destroyed = false;

  ngAfterViewInit(): void {
    if (this.shouldSkip()) {
      this.finishImmediately();
      return;
    }

    this.lockScroll();

    this.zone.runOutsideAngular(() => {
      void this.start();
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;

    this.intro?.kill();
    this.exitTimeline?.kill();
    gsap.killTweensOf(this.progressState);

    this.unlockScroll();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.skip();
  }

  /** تخطي المقدمة: يروح للخروج على طول بسرعة */
  skip(): void {
    if (this.completed) {
      return;
    }

    // الخروج شغال بالفعل: بس سرّعه
    if (this.exiting) {
      this.exitTimeline?.timeScale(SPEED * 3);
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.intro?.kill();
      gsap.killTweensOf(this.progressState);

      gsap.set(this.logoWrapRef.nativeElement, {
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: 0,
      });

      this.progressState.value = 1;
      this.renderProgress();

      this.startExit(true);
    });
  }

  /* Start */

  /** الـ AppComponent هو اللي بيقرر يعرض البريلودر ولا لأ (sessionStorage) */
  private shouldSkip(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private async start(): Promise<void> {
    this.assetsReady = this.preloadAssets();

    this.setupInitialState();

    // استنى اللوجو يتفك عشان ما يظهرش فاضي (بحد أقصى 300ms)
    await Promise.race([this.decodeLogo(), this.wait(300)]);

    if (this.destroyed || this.exiting) {
      return;
    }

    this.intro = this.createIntro();
  }

  private decodeLogo(): Promise<void> {
    return this.logoImgRef.nativeElement.decode().catch(() => undefined);
  }

  /** الخطوط + صورة الهيرو، بحد أقصى MAX_ASSET_WAIT_MS */
  private preloadAssets(): Promise<void> {
    const fonts: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();

    const heroImage = new Promise<void>((resolve) => {
      const image = new Image();
      image.src = HERO_IMAGE;
      image.decode().then(
        () => resolve(),
        () => resolve(),
      );
    });

    return Promise.race([
      Promise.all([fonts, heroImage]).then(() => undefined),
      this.wait(MAX_ASSET_WAIT_MS),
    ]);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /* Intro */

  private letters(): NodeListOf<Element> {
    return this.nameWrapRef.nativeElement.querySelectorAll(
      '.preloader__name-letter',
    );
  }

  private setupInitialState(): void {
    const root = this.preloaderRef.nativeElement;

    gsap.set(this.logoWrapRef.nativeElement, {
      opacity: 0,
      scale: 0.72,
      y: 8,
      rotate: -3,
    });

    gsap.set(this.nameWrapRef.nativeElement, {
      opacity: 0,
      y: 12,
    });

    gsap.set(this.letters(), {
      opacity: 0,
      y: 26,
      rotateX: -80,
      filter: 'blur(8px)',
      transformPerspective: 500,
      transformOrigin: '50% 100%',
    });

    gsap.set(this.techsRef.nativeElement, { opacity: 0, y: 8 });
    gsap.set(this.statusRef.nativeElement, { opacity: 0, y: 7 });
    gsap.set(this.progressRef.nativeElement, { opacity: 0 });

    gsap.set(this.progressBarRef.nativeElement, {
      scaleX: 0,
      transformOrigin: 'left center',
    });

    gsap.set(this.scanRef.nativeElement, { xPercent: -120, opacity: 0 });

    gsap.set(this.exitLineRef.nativeElement, {
      scaleX: 0,
      transformOrigin: 'center center',
    });

    gsap.set(root.querySelectorAll('.preloader__fragment'), {
      opacity: 0,
      y: 10,
    });

    gsap.set(root.querySelectorAll('.preloader__ambient'), { opacity: 0 });

    gsap.set(this.skipRef.nativeElement, { opacity: 0 });
  }

  private createIntro(): gsap.core.Timeline {
    const root = this.preloaderRef.nativeElement;

    const ambient = root.querySelectorAll('.preloader__ambient');
    const fragments = root.querySelectorAll('.preloader__fragment');

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        void this.onIntroComplete();
      },
    });

    tl.to(ambient, { opacity: 1, duration: 0.7, stagger: 0.1 }, 0)
      .to(
        this.logoWrapRef.nativeElement,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotate: 0,
          duration: 0.8,
          ease: 'back.out(1.6)',
        },
        0.2,
      )

      // الاسم حرف حرف
      .to(
        this.nameWrapRef.nativeElement,
        { opacity: 1, y: 0, duration: 0.01 },
        0.9,
      )
      .to(
        this.letters(),
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          filter: 'blur(0px)',
          duration: 0.6,
          stagger: 0.12,
          ease: 'back.out(1.5)',
        },
        0.9,
      )

      // الـ progress لحد 82%، والباقي بعد ما الأصول تتحمل
      .to(
        this.statusRef.nativeElement,
        { opacity: 1, y: 0, duration: 0.5 },
        1.1,
      )
      .to(this.progressRef.nativeElement, { opacity: 1, duration: 0.3 }, 1.1)
      .to(
        this.progressState,
        {
          value: 0.82,
          duration: 2.1,
          ease: 'power1.inOut',
          onUpdate: () => this.renderProgress(),
        },
        1.1,
      )

      .to(fragments, { opacity: 0.55, y: 0, duration: 0.5, stagger: 0.12 }, 1.3)
      .to(this.skipRef.nativeElement, { opacity: 1, duration: 0.5 }, 1.2)
      .to(this.techsRef.nativeElement, { opacity: 1, y: 0, duration: 0.5 }, 2.1)

      // مسح أزرق على الاسم
      .to(
        this.scanRef.nativeElement,
        {
          opacity: 1,
          xPercent: 120,
          duration: 0.8,
          ease: 'power2.inOut',
        },
        2.45,
      )

      .to({}, { duration: 0.15 });

    tl.timeScale(SPEED);

    return tl;
  }

  private async onIntroComplete(): Promise<void> {
    // لو الأصول لسه بتتحمل هنستنى (بحد أقصى MAX_ASSET_WAIT_MS من البداية)
    await this.assetsReady;

    if (this.destroyed || this.exiting) {
      return;
    }

    // ركّب التطبيق تحت البريلودر قبل الخروج، عشان الزوم يبقى سلس والهيرو يبدأ بدري
    this.emitReady();

    gsap.to(this.progressState, {
      value: 1,
      duration: 0.3,
      ease: 'power2.out',
      onUpdate: () => this.renderProgress(),
      onComplete: () => this.startExit(false),
    });
  }

  private renderProgress(): void {
    const value = this.progressState.value;

    gsap.set(this.progressBarRef.nativeElement, { scaleX: value });

    this.counterRef.nativeElement.textContent = `${Math.round(value * 100)}%`;
  }

  /* Exit: اللوجو يتكبّر لحد ما يغطي الشاشة والهيرو يظهر */

  private startExit(fast: boolean): void {
    if (this.exiting || this.destroyed) {
      return;
    }

    this.exiting = true;

    const root = this.preloaderRef.nativeElement;
    const logo = this.logoImgRef.nativeElement;
    const frame = this.logoWrapRef.nativeElement;

    // قياس مكان اللوجو وحجم الزوم قبل أي حركة
    const rect = logo.getBoundingClientRect();
    const toCenterX = window.innerWidth / 2 - (rect.left + rect.width / 2);
    const toCenterY = window.innerHeight / 2 - (rect.top + rect.height / 2);
    const coverScale =
      (Math.hypot(window.innerWidth, window.innerHeight) / rect.width) * 1.15;

    const others: Element[] = [
      this.nameWrapRef.nativeElement,
      this.techsRef.nativeElement,
      this.statusRef.nativeElement,
      this.progressRef.nativeElement,
      this.skipRef.nativeElement,
      ...Array.from(root.querySelectorAll('.preloader__fragment')),
      ...Array.from(root.querySelectorAll('.preloader__ambient')),
    ];

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => this.complete(),
    });

    tl.to(
      others,
      { opacity: 0, y: -8, duration: 0.35, stagger: 0.03, ease: 'power2.in' },
      0,
    )

      // شق ضوء أفقي
      .fromTo(
        this.exitLineRef.nativeElement,
        { scaleX: 0, opacity: 1 },
        { scaleX: 1, duration: 0.3 },
        0.05,
      )
      .to(this.exitLineRef.nativeElement, { opacity: 0, duration: 0.2 }, 0.4)

      .to(
        frame,
        {
          borderColor: 'rgba(96, 165, 250, 0)',
          backgroundColor: 'rgba(255, 255, 255, 0)',
          boxShadow:
            '0 0 0px rgba(59, 130, 246, 0), inset 0 0 0px rgba(96, 165, 250, 0)',
          duration: 0.3,
          ease: 'power2.out',
        },
        0.1,
      )

      // اللوجو ينزل لنص الشاشة ويتكبّر
      .to(
        logo,
        {
          x: toCenterX,
          y: toCenterY,
          scale: coverScale,
          duration: 1,
          ease: 'power3.in',
        },
        0.1,
      )
      .to(logo, { opacity: 0, duration: 0.35, ease: 'power1.in' }, 0.75)

      // احتياطي لحالة skip (في الحالة العادية اتبعت قبل كده)
      .add(() => this.emitReady(), 0.5)

      .to(root, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.85);

    tl.timeScale(fast ? SPEED * 2 : SPEED);

    this.exitTimeline = tl;
  }

  private emitReady(): void {
    if (this.readyEmitted) {
      return;
    }

    this.readyEmitted = true;

    this.zone.run(() => this.ready.emit());
  }

  private complete(): void {
    if (this.completed) {
      return;
    }

    this.completed = true;

    this.emitReady();
    this.unlockScroll();

    gsap.set(this.preloaderRef.nativeElement, {
      pointerEvents: 'none',
      visibility: 'hidden',
    });

    this.zone.run(() => this.finished.emit());
  }

  private finishImmediately(): void {
    const root = this.preloaderRef.nativeElement;

    root.style.visibility = 'hidden';
    root.style.pointerEvents = 'none';

    // بعد الـ change detection الحالي، عشان الـ parent ما يتغيرش في نصه
    queueMicrotask(() => this.complete());
  }

  /* Helpers */

  private lockScroll(): void {
    document.documentElement.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    document.documentElement.style.removeProperty('overflow');
  }
}
