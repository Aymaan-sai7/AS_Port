import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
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
  skills: SkillWithIcon[] = [];
  hoveredSkillIndex: number | null = null;

  private skillsWaveTicker?: (time: number) => void;
  private skillsCarouselTimer?: ReturnType<typeof setInterval>;
  private skillsGridOriginalHeight = '';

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
    this.startSkillsWave();
    this.startSkillsCarousel();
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

    this.skillsWaveTicker = (time: number) => {
      cards.forEach((_card, index) => {
        const phase = index * 0.38;
        const wave = Math.sin(time * 1.25 + phase);
        const multiplier = this.hoveredSkillIndex === index ? 1.8 : 1;
        const icon = icons[index];
        if (icon) {
          gsap.set(icon, {
            y: wave * 5 * multiplier,
            rotation: Math.sin(time * 0.8 + phase) * 4 * multiplier,
            scale: 1 + wave * 0.035 * multiplier,
          });
        }
        const glow = glows[index];
        if (glow) {
          gsap.set(glow, { opacity: 0.12 + (wave + 1) * 0.1 });
        }
      });
    };
    gsap.ticker.add(this.skillsWaveTicker);
  }

  private stopSkillsWave(): void {
    if (!this.skillsWaveTicker) {
      return;
    }
    gsap.ticker.remove(this.skillsWaveTicker);
    this.skillsWaveTicker = undefined;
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
