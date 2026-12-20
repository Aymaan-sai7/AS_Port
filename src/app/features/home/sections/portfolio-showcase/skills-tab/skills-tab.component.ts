import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { Skill } from '../../../../../core/models/skill.model';
import { ContentService } from '../../../../../core/services/content.service';
import { getSkillIcon } from '../../../../../shared/icons';
import { animateCardsIn } from '../tab-animations';

gsap.registerPlugin(Flip);

interface SkillWithIcon extends Skill {
  iconFile: string | null;
  iconHex: string | null;
  needsLightChip: boolean;
}

@Component({
  selector: 'app-skills-tab',
  standalone: true,
  templateUrl: './skills-tab.component.html',
})
export class SkillsTabComponent implements OnDestroy {
  @Input() reduceMotion = false;

  @ViewChild('skillsGrid')
  private skillsGridRef?: ElementRef<HTMLElement>;

  @ViewChildren('skillCard')
  private skillCards!: QueryList<ElementRef<HTMLElement>>;

  private readonly content = inject(ContentService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);
  skills: SkillWithIcon[] = [];
  hoveredSkillIndex: number | null = null;

  private skillsWaveTicker?: (time: number) => void;
  private waveActive = false;
  private skillsCarouselTimer?: ReturnType<typeof setInterval>;
  private skillsGridOriginalHeight = '';
  private gridObserver?: IntersectionObserver;
  private gridVisible = true;

  constructor() {
    this.skills = this.orderSkillsIconsFirst(
      this.content.getSkills().map((skill) => {
        const icon = getSkillIcon(skill.name);
        return {
          ...skill,
          iconFile: icon?.file ?? null,
          iconHex: icon?.glowHex ?? null,
          needsLightChip: icon?.needsLightChip ?? false,
        };
      }),
    );
  }

  ngOnDestroy(): void {
    this.gridObserver?.disconnect();
    this.stopSkillsWave();
    this.stopSkillsCarousel();
    this.unlockSkillsGridHeight();
    gsap.killTweensOf(
      this.skillCards?.toArray().map((card) => card.nativeElement) ?? [],
    );
  }

  animateIn(direction = 1): void {
    const cards =
      this.skillCards?.toArray().map((card) => card.nativeElement) ?? [];
    animateCardsIn(cards, this.reduceMotion, direction);

    if (this.reduceMotion || !cards.length) {
      return;
    }

    this.lockSkillsGridHeight();

    // برا الـ zone عشان الـ ticker والـ interval ما يشغّلوش change detection
    this.zone.runOutsideAngular(() => {
      this.startSkillsWave();
      this.startSkillsCarousel();
      this.observeGrid();
    });
  }

  private orderSkillsIconsFirst(skills: SkillWithIcon[]): SkillWithIcon[] {
    return [...skills].sort(
      (a, b) => Number(!a.iconFile) - Number(!b.iconFile),
    );
  }

  private lockSkillsGridHeight(): void {
    const grid = this.skillsGridRef?.nativeElement;
    if (!grid) {
      return;
    }
    if (!this.skillsGridOriginalHeight) {
      this.skillsGridOriginalHeight = grid.style.minHeight;
    }
    grid.style.minHeight = `${grid.getBoundingClientRect().height}px`;
  }

  private unlockSkillsGridHeight(): void {
    const grid = this.skillsGridRef?.nativeElement;
    if (!grid) {
      return;
    }
    grid.style.minHeight = this.skillsGridOriginalHeight;
    this.skillsGridOriginalHeight = '';
  }

  /** الـ wave والـ carousel بيقفوا لما الشبكة تخرج من الشاشة */
  private observeGrid(): void {
    const grid = this.skillsGridRef?.nativeElement;
    if (!grid || this.gridObserver) {
      return;
    }

    this.gridObserver = new IntersectionObserver(
      ([entry]) => {
        this.gridVisible = entry.isIntersecting;
        this.setWaveActive(this.gridVisible);
      },
      { rootMargin: '100px' },
    );

    this.gridObserver.observe(grid);
  }

  private startSkillsWave(): void {
    if (this.reduceMotion || this.skillsWaveTicker) {
      return;
    }
    const cards = this.skillCards?.toArray().map((card) => card.nativeElement);
    if (!cards?.length) {
      return;
    }

    const icons = cards.map((card) =>
      card.querySelector<HTMLElement>('[data-skill-icon]'),
    );
    const glows = cards.map((card) =>
      card.querySelector<HTMLElement>('[data-skill-glow]'),
    );

    // طبقة مستقلة لكل أيقونة وتوهّج: الحركة مش بتعيد رسم الـ blur
    for (const icon of icons) {
      if (icon) {
        icon.style.willChange = 'transform';
      }
    }
    for (const glow of glows) {
      if (glow) {
        glow.style.willChange = 'opacity';
      }
    }

    this.skillsWaveTicker = (time: number) => {
      // الكارت اللي الماوس عليه (حسب ترتيبه الحالي بعد الـ carousel)
      const hovered =
        this.hoveredSkillIndex === null
          ? null
          : this.skillCards.get(this.hoveredSkillIndex)?.nativeElement;

      cards.forEach((card, index) => {
        const phase = index * 0.38;
        const wave = Math.sin(time * 1.25 + phase);
        const multiplier = card === hovered ? 1.8 : 1;

        const icon = icons[index];
        if (icon) {
          const y = wave * 5 * multiplier;
          const rotation = Math.sin(time * 0.8 + phase) * 4 * multiplier;
          const scale = 1 + wave * 0.035 * multiplier;
          // كتابة مباشرة على الـ style: أرخص بكتير من gsap.set كل frame
          icon.style.transform = `translate3d(0, ${y}px, 0) rotate(${rotation}deg) scale(${scale})`;
        }

        const glow = glows[index];
        if (glow) {
          glow.style.opacity = String(0.12 + (wave + 1) * 0.1);
        }
      });
    };

    this.setWaveActive(true);
  }

  private setWaveActive(active: boolean): void {
    const tick = this.skillsWaveTicker;
    if (!tick || this.waveActive === active) {
      return;
    }
    this.waveActive = active;

    if (active) {
      gsap.ticker.add(tick);
    } else {
      gsap.ticker.remove(tick);
    }
  }

  private stopSkillsWave(): void {
    if (!this.skillsWaveTicker) {
      return;
    }
    gsap.ticker.remove(this.skillsWaveTicker);
    this.skillsWaveTicker = undefined;
    this.waveActive = false;
  }

  private startSkillsCarousel(): void {
    if (this.reduceMotion || this.skillsCarouselTimer) {
      return;
    }
    this.skillsCarouselTimer = setInterval(() => this.rotateSkillsCarousel(), 5000);
  }

  private stopSkillsCarousel(): void {
    if (!this.skillsCarouselTimer) {
      return;
    }
    clearInterval(this.skillsCarouselTimer);
    this.skillsCarouselTimer = undefined;
  }

  private rotateSkillsCarousel(): void {
    if (!this.gridVisible || document.hidden) {
      return;
    }
    if (!this.skillCards?.length) {
      return;
    }
    const cards = this.skillCards.toArray().map((card) => card.nativeElement);
    const iconSkills = this.skills.filter((skill) => skill.iconFile);
    const conceptSkills = this.skills.filter((skill) => !skill.iconFile);
    if (iconSkills.length < 2) {
      return;
    }

    const state = Flip.getState(cards);
    this.skills = [...iconSkills.slice(1), iconSkills[0], ...conceptSkills];
    this.cdr.detectChanges();
    Flip.from(state, {
      duration: 0.8,
      ease: 'power3.inOut',
      stagger: 0.035,
      absolute: true,
    });
  }
}
