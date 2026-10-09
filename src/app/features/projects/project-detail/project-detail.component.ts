import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectsService } from '../../../core/services/projects.service';
import { Project } from '../../../core/models/project.model';
import { AppIconComponent } from '../../../shared/icons';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [AppIconComponent, RouterLink],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements AfterViewInit, OnDestroy {
  @ViewChild('articleRoot') articleRef!: ElementRef<HTMLElement>;
  @ViewChild('heroImage') heroImageRef!: ElementRef<HTMLElement>;
  @ViewChild('heroTitle') heroTitleRef!: ElementRef<HTMLElement>;
  @ViewChild('heroMeta') heroMetaRef!: ElementRef<HTMLElement>;
  @ViewChild('stackSection') stackSectionRef!: ElementRef<HTMLElement>;
  @ViewChild('featuresSection') featuresSectionRef!: ElementRef<HTMLElement>;
  @ViewChild('problemBlock') problemBlockRef!: ElementRef<HTMLElement>;
  @ViewChild('approachBlock') approachBlockRef!: ElementRef<HTMLElement>;
  @ViewChild('outcomeBlock') outcomeBlockRef!: ElementRef<HTMLElement>;
  @ViewChildren('stackBadge') stackBadges!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('featureItem') featureItems!: QueryList<
    ElementRef<HTMLElement>
  >;
  @ViewChildren('accentLine') accentLines!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('bgOrb') bgOrbs!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('orbLayer') orbLayers!: QueryList<ElementRef<HTMLElement>>;
  @ViewChild('cursorGlow') cursorGlowRef!: ElementRef<HTMLElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly projectsService = inject(ProjectsService);

  readonly project: Project | undefined = this.projectsService.getBySlug(
    this.route.snapshot.paramMap.get('slug') ?? '',
  );

  private triggers: ScrollTrigger[] = [];
  private reducedMotion = false;
  private pointerMoveHandler?: (e: PointerEvent) => void;

  ngAfterViewInit(): void {
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    this.animateBackground(); // مستقل عن وجود المشروع/السكرول
    this.setupPointerParallax(); // مستقل بردو — بيشتغل حتى لو مفيش مشروع

    if (!this.project || this.reducedMotion) return;

    this.animateHero();
    this.animateHeroZoom();
    this.animateStackSection();
    this.animateFeaturesSection();
    this.animateAccentLines();
    this.animateTextBlock(this.problemBlockRef.nativeElement, -40); // من الشمال
    this.animateTextBlock(this.approachBlockRef.nativeElement, 40); // من اليمين
    this.animateTextBlock(this.outcomeBlockRef.nativeElement, -40); // من الشمال
  }

  ngOnDestroy(): void {
    this.triggers.forEach((t) => t.kill());
    gsap.killTweensOf(this.bgOrbs?.toArray().map((o) => o.nativeElement) ?? []);
    if (this.pointerMoveHandler) {
      window.removeEventListener('pointermove', this.pointerMoveHandler);
    }
  }

  // نمط 1: دخول عند تحميل الصفحة مباشرة (بدون scroll) — الهيرو بس
  private animateHero(): void {
    gsap.set(this.heroImageRef.nativeElement, { opacity: 0, scale: 1.04 });
    gsap.set(this.heroTitleRef.nativeElement, { opacity: 0, y: 20 });
    gsap.set(this.heroMetaRef.nativeElement, { opacity: 0, y: 15 });

    gsap
      .timeline({ delay: 0.1 })
      .to(this.heroImageRef.nativeElement, {
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: 'power2.out',
      })
      .to(
        this.heroTitleRef.nativeElement,
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
        '-=0.5',
      )
      .to(
        this.heroMetaRef.nativeElement,
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '-=0.3',
      );
  }

  // نمط 2: بادچات الـstack بتظهر واحد ورا التاني (scale-in) عند وصول القسم للشاشة
  private animateStackSection(): void {
    const badges = this.stackBadges.toArray().map((b) => b.nativeElement);
    gsap.set(badges, { opacity: 0, scale: 0.7 });

    const trigger = ScrollTrigger.create({
      trigger: this.stackSectionRef.nativeElement,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(badges, {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          stagger: 0.05,
          ease: 'back.out(1.7)',
        });
      },
    });
    this.triggers.push(trigger);
  }

  // نمط 3: الـkey features بتدخل بالتبادل من اليمين والشمال، واحد ورا التاني
  private animateFeaturesSection(): void {
    const items = this.featureItems.toArray().map((f) => f.nativeElement);
    items.forEach((item, i) => {
      gsap.set(item, { opacity: 0, x: i % 2 === 0 ? -50 : 50 });
    });

    const trigger = ScrollTrigger.create({
      trigger: this.featuresSectionRef.nativeElement,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        gsap.to(items, {
          opacity: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power2.out',
        });
      },
    });
    this.triggers.push(trigger);
  }

  // نمط 4: fade-up عادي لكل بلوك نص (Problem/Approach/Outcome)، لكن كل واحد باتجاه أفقي مختلف
  private animateTextBlock(el: HTMLElement, fromX: number): void {
    gsap.set(el, { opacity: 0, x: fromX, y: 20 });

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      once: true,
      onEnter: () => {
        gsap.to(el, {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
        });
      },
    });
    this.triggers.push(trigger);
  }

  // نمط 5: زووم بطيء لصورة الهيرو مربوط بتقدّم السكرول في الصفحة كلها — scrub بدل once، إحساس مستمر مش لحظي
  // (الصورة بقت sticky في العمود الشمال، فحركة scale أنسب من translate اللي كانت هتتعارض مع التثبيت)
  private animateHeroZoom(): void {
    const trigger = ScrollTrigger.create({
      trigger: this.articleRef.nativeElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      onUpdate: (self) => {
        gsap.set(this.heroImageRef.nativeElement, {
          scale: 1 + self.progress * 0.03,
        });
      },
    });
    this.triggers.push(trigger);
  }

  // نمط 6 (جديد): خط تمييز تحت العناوين الرئيسية بيتمدد من 0 لكامل العرض عند الدخول للشاشة
  private animateAccentLines(): void {
    this.accentLines.forEach((lineRef) => {
      const line = lineRef.nativeElement;
      gsap.set(line, { scaleX: 0, transformOrigin: 'left center' });

      const trigger = ScrollTrigger.create({
        trigger: line,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(line, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' });
        },
      });
      this.triggers.push(trigger);
    });
  }

  // نمط 7: خلفية حيّة — كرات ضبابية مونوكروم بتتحرك حركة عضوية بطيئة (انسياب + تنفّس) مستمرة طول الصفحة
  private animateBackground(): void {
    const orbs = this.bgOrbs?.toArray().map((o) => o.nativeElement) ?? [];
    if (!orbs.length) return;

    if (this.reducedMotion) return; // تفضل ثابتة في مكانها الافتراضي

    const motionByIndex = [
      { x: 60, y: -40, duration: 11 },
      { x: -50, y: 50, duration: 14 },
      { x: 40, y: 30, duration: 9 },
    ];

    orbs.forEach((orb, i) => {
      const m = motionByIndex[i % motionByIndex.length];
      // انسياب مستمر
      gsap.to(orb, {
        x: m.x,
        y: m.y,
        duration: m.duration,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      // "تنفّس" مستقل (scale + opacity) عشان الحركة تبقى عضوية مش خط مستقيم بس
      gsap.to(orb, {
        scale: 1.15,
        opacity: '+=0.15',
        duration: m.duration * 0.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.6,
      });
    });
  }

  // نمط 8 (جديد): توهج بيتبع الماوس مباشرة + الكرات بتتحرك بعمق مختلف (parallax) حسب موضع الماوس
  // — ده اللي بيدي إحساس "تفاعل" حقيقي مع الخلفية بدل حركة ثابتة بس
  private setupPointerParallax(): void {
    if (this.reducedMotion) return;

    const layers = this.orbLayers?.toArray().map((l) => l.nativeElement) ?? [];
    const glow = this.cursorGlowRef?.nativeElement;
    if (!layers.length && !glow) return;

    // كل طبقة بتتحرك بعمق مختلف عن التانية عشان يحس المستخدم بعمق حقيقي مش حركة واحدة موحّدة
    const depthByIndex = [18, 32, 50];
    const layerSetters = layers.map((layer, i) => {
      const depth = depthByIndex[i % depthByIndex.length];
      return {
        x: gsap.quickTo(layer, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(layer, 'y', { duration: 0.9, ease: 'power3' }),
        depth,
      };
    });

    const glowX = glow
      ? gsap.quickTo(glow, 'x', { duration: 0.5, ease: 'power3' })
      : null;
    const glowY = glow
      ? gsap.quickTo(glow, 'y', { duration: 0.5, ease: 'power3' })
      : null;
    let glowRevealed = false;

    this.pointerMoveHandler = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5; // من -0.5 لـ 0.5
      const ny = e.clientY / window.innerHeight - 0.5;

      layerSetters.forEach((l) => {
        l.x(nx * l.depth);
        l.y(ny * l.depth);
      });

      glowX?.(e.clientX);
      glowY?.(e.clientY);

      if (glow && !glowRevealed) {
        glowRevealed = true;
        gsap.to(glow, { opacity: 0.35, duration: 0.6 });
      }
    };

    window.addEventListener('pointermove', this.pointerMoveHandler, {
      passive: true,
    });
  }
}
