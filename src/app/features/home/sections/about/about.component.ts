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

import { RouterLink } from '@angular/router';

import gsap from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';

import { ContentService } from '../../../../core/services/content.service';
import { Skill } from '../../../../core/models/skill.model';
import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';
import { AppIconComponent } from '../../../../shared/icons';

gsap.registerPlugin(TextPlugin);

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, AnimatedBackgroundComponent, AppIconComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  @ViewChild('sectionRoot')
  sectionRootRef!: ElementRef<HTMLElement>;

  @ViewChild('codeCard')
  codeCardRef!: ElementRef<HTMLElement>;

  @ViewChild('codeLines')
  codeLinesRef!: ElementRef<HTMLElement>;

  @ViewChild('badge')
  badgeRef!: ElementRef<HTMLElement>;

  @ViewChild('titleGroup')
  titleGroupRef!: ElementRef<HTMLElement>;

  @ViewChild('mainTitle')
  mainTitleRef!: ElementRef<HTMLElement>;

  @ViewChild('typedRoleWrap')
  typedRoleWrapRef!: ElementRef<HTMLElement>;

  @ViewChild('typedRole')
  typedRoleRef!: ElementRef<HTMLElement>;

  @ViewChild('bioBlock')
  bioBlockRef!: ElementRef<HTMLElement>;

  @ViewChild('buttonsGroup')
  buttonsGroupRef!: ElementRef<HTMLElement>;

  @ViewChildren('skillToken')
  skillTokens!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('bioWord')
  bioWords!: QueryList<ElementRef<HTMLElement>>;

  readonly skills: Skill[];

  readonly skillNames: string[];

  readonly bioWordsText = [
    "I'm",
    'Ayman',
    'Said,',
    'a',
    'Software',
    'Engineer',
    'with',
    'a',
    'strong',
    'frontend',
    'background',
    'in',
    'Angular',
    'and',
    'React.',
    "I'm",
    'currently',
    'expanding',
    'into',
    'backend',
    'development',
    'with',
    'C#,',
    '.NET,',
    'and',
    'databases,',
    'with',
    'the',
    'goal',
    'of',
    'building',
    'complete,',
    'production-ready',
    'applications.',
  ];

  readonly typedRoles = ['Angular', '.NET'];

  private animationContext?: gsap.Context;

  private observer?: IntersectionObserver;

  private visibilityObserver?: IntersectionObserver;

  /** الأنيميشنز المستمرة: بتقف لما السكشن يخرج من الشاشة */
  private ambient: gsap.core.Animation[] = [];

  private sectionVisible = true;

  private hasAnimated = false;

  private reducedMotion = false;

  constructor(
    private readonly content: ContentService,
    private readonly zone: NgZone,
  ) {
    this.skills = this.content.getSkills();

    this.skillNames = ['Angular', 'React', 'TypeScript', 'C#', '.NET', 'SQL'];
  }

  ngAfterViewInit(): void {
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (this.reducedMotion) {
      this.setReducedMotionState();
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;

          // GSAP برا الـ zone عشان كل frame ما يشغّل change detection
          this.zone.runOutsideAngular(() => this.runSequence());

          this.observer?.disconnect();
        }
      },
      {
        // A ratio threshold never fires on a tall section in a short phone viewport.
        rootMargin: '0px 0px -15% 0px',
      },
    );

    this.observer.observe(this.sectionRootRef.nativeElement);

    this.zone.runOutsideAngular(() => {
      this.visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          this.sectionVisible = entry.isIntersecting;
          this.syncAmbient();
        },
        { rootMargin: '100px' },
      );

      this.visibilityObserver.observe(this.sectionRootRef.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.visibilityObserver?.disconnect();
    this.animationContext?.revert();
  }

  private setReducedMotionState(): void {
    const lines =
      this.codeLinesRef.nativeElement.querySelectorAll('[data-line]');

    const skillTokens = this.skillTokens
      .toArray()
      .map((token) => token.nativeElement);

    const bioWords = this.bioWords.toArray().map((word) => word.nativeElement);

    gsap.set(
      [
        this.codeCardRef.nativeElement,
        this.badgeRef.nativeElement,
        this.titleGroupRef.nativeElement,
        this.typedRoleWrapRef.nativeElement,
        this.bioBlockRef.nativeElement,
        this.buttonsGroupRef.nativeElement,
      ],
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      },
    );

    gsap.set(lines, {
      opacity: 1,
      x: 0,
    });

    gsap.set(skillTokens, {
      opacity: 1,
      y: 0,
    });

    gsap.set(bioWords, {
      opacity: 1,
      y: 0,
    });

    this.typedRoleRef.nativeElement.textContent = 'Angular · .NET';
  }

  private runSequence(): void {
    this.animationContext = gsap.context(() => {
      const codeLines = Array.from(
        this.codeLinesRef.nativeElement.querySelectorAll('[data-line]'),
      ) as HTMLElement[];

      const skillTokens = this.skillTokens
        .toArray()
        .map((token) => token.nativeElement);

      const bioWords = this.bioWords
        .toArray()
        .map((word) => word.nativeElement);

      gsap.set(this.codeCardRef.nativeElement, {
        opacity: 0,
        x: 45,
        scale: 0.97,
      });

      gsap.set(codeLines, {
        opacity: 0,
        x: -8,
      });

      gsap.set(skillTokens, {
        opacity: 0,
        y: 5,
      });

      gsap.set(bioWords, {
        opacity: 0,
        y: 8,
      });

      gsap.set(this.badgeRef.nativeElement, {
        opacity: 0,
        y: -14,
      });

      gsap.set(this.titleGroupRef.nativeElement, {
        opacity: 0,
        x: -28,
      });

      gsap.set(this.typedRoleWrapRef.nativeElement, {
        opacity: 0,
        y: 10,
      });

      gsap.set(this.bioBlockRef.nativeElement, {
        opacity: 1,
      });

      gsap.set(this.buttonsGroupRef.nativeElement, {
        opacity: 0,
        y: 14,
      });

      const tl = gsap.timeline({
        delay: 0.08,
      });

      tl.to(this.badgeRef.nativeElement, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
      })

        .to(
          this.titleGroupRef.nativeElement,
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          '+=0.08',
        )

        .to(
          this.typedRoleWrapRef.nativeElement,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
          },
          '+=0.05',
        )

        .to(
          bioWords,
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            stagger: 0.035,
            ease: 'power2.out',
          },
          '+=0.08',
        )

        .to(
          this.buttonsGroupRef.nativeElement,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
          },
          '+=0.15',
        )

        .to(
          this.codeCardRef.nativeElement,
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.75,
            ease: 'power3.out',
          },
          '<',
        )

        .to(
          codeLines,
          {
            opacity: 1,
            x: 0,
            duration: 0.3,
            stagger: 0.09,
            ease: 'power2.out',
          },
          '-=0.35',
        )

        .to(
          skillTokens,
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.07,
            ease: 'power2.out',
          },
          '-=0.15',
        )

        .add(() => {
          // جوه الـ context عشان الـ loops تتقفل مع revert() لما الصفحة تتشال
          this.animationContext?.add(() => {
            // على الموبايل: بنوقف التأثيرات اللي بتعمل repaint كل فريم (ضل وألوان)
            const phone = window.matchMedia('(max-width: 767px)').matches;

            this.ambient = [
              ...(phone ? [] : [this.startBadgeGlow(), this.startTitleLightSweep()]),
              this.startTypewriter(),
              this.startCodeCardFloat(),
              ...(phone ? [] : this.startBioHighlight()),
            ];

            this.syncAmbient();
          });
        });
    }, this.sectionRootRef.nativeElement);
  }

  private syncAmbient(): void {
    this.ambient.forEach((a) =>
      this.sectionVisible ? a.resume() : a.pause(),
    );
  }

  private startBadgeGlow(): gsap.core.Tween {
    return gsap.to(this.badgeRef.nativeElement, {
      boxShadow:
        '0 0 0 3px rgba(34,197,94,0.10), 0 0 22px rgba(34,197,94,0.08)',
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      repeatDelay: 1.5,
    });
  }

  private startTitleLightSweep(): gsap.core.Timeline {
    gsap.set(this.mainTitleRef.nativeElement, {
      color: '#F5F5F0',
    });

    const timeline = gsap.timeline({
      repeat: -1,
      repeatDelay: 7,
    });

    timeline
      .to(this.mainTitleRef.nativeElement, {
        color: '#60A5FA',
        duration: 0.8,
        ease: 'power2.out',
      })
      .to(this.mainTitleRef.nativeElement, {
        color: '#F5F5F0',
        duration: 1.1,
        ease: 'power2.out',
      });

    return timeline;
  }

  private startTypewriter(): gsap.core.Timeline {
    const el = this.typedRoleRef.nativeElement;

    const timeline = gsap.timeline({
      repeat: -1,
    });

    timeline
      .set(el, {
        text: '',
        opacity: 1,
      })

      .to(el, {
        text: this.typedRoles[0],
        duration: 0.85,
        ease: `steps(${this.typedRoles[0].length})`,
      })

      .to(
        {},
        {
          duration: 2.8,
        },
      )

      .to(el, {
        text: '',
        duration: 0.55,
        ease: `steps(${this.typedRoles[0].length})`,
      })

      .to(el, {
        text: this.typedRoles[1],
        duration: 0.7,
        ease: `steps(${this.typedRoles[1].length})`,
      })

      .to(
        {},
        {
          duration: 2.8,
        },
      )

      .to(el, {
        text: '',
        duration: 0.5,
        ease: `steps(${this.typedRoles[1].length})`,
      })

      .to(
        {},
        {
          duration: 0.5,
        },
      );

    return timeline;
  }

  private startBioHighlight(): gsap.core.Tween[] {
    const words = this.bioWords.toArray().map((word) => word.nativeElement);

    if (!words.length) {
      return [];
    }

    const importantWords = ['Angular', 'React.', 'C#,', '.NET,'];

    return importantWords.flatMap((word) => {
      const element = words.find((item) => item.textContent?.trim() === word);

      if (!element) {
        return [];
      }

      return [
        gsap.to(element, {
          color: '#60A5FA',
          duration: 0.8,
          repeat: -1,
          yoyo: true,
          repeatDelay: 4,
          ease: 'sine.inOut',
        }),
      ];
    });
  }

  private startCodeCardFloat(): gsap.core.Tween {
    return gsap.to(this.codeCardRef.nativeElement, {
      y: -4,
      duration: 4.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }
}
