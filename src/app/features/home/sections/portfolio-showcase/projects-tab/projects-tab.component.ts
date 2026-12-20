import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnInit,
  OnDestroy,
  QueryList,
  ViewChildren,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import gsap from 'gsap';
import { Project } from '../../../../../core/models/project.model';
import { ProjectsService } from '../../../../../core/services/projects.service';
import { AppIconComponent } from '../../../../../shared/icons';
import { animateCardsIn } from '../tab-animations';

type GallerySlot = 'front' | 'back';

interface GalleryState {
  currentIndex: number;
  nextIndex: number;
  frontSlot: GallerySlot;
}

@Component({
  selector: 'app-projects-tab',
  standalone: true,
  imports: [AppIconComponent, RouterLink],
  templateUrl: './projects-tab.component.html',
})
export class ProjectsTabComponent implements OnInit, OnDestroy {
  @Input() reduceMotion = false;
  @Input() shuffleOnInit = false;

  @ViewChildren('animatedCard')
  private cards!: QueryList<ElementRef<HTMLElement>>;

  private readonly projectsService = inject(ProjectsService);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly originalProjects = this.projectsService.getAll();
  projects: Project[] = [...this.originalProjects];
  visibleProjectsCount = 6;

  private readonly galleryStates = new Map<string, GalleryState>();
  private readonly preloaded = new Set<string>();
  private readonly galleryTimers = new Map<
    string,
    ReturnType<typeof setInterval>
  >();

  constructor() {
    this.initializeGalleryStates();
  }

  ngOnInit(): void {
    if (this.shuffleOnInit) {
      this.projects = this.shuffle([...this.originalProjects]);
    }

    this.visibleProjectsCount = Math.min(6, this.projects.length);
  }

  ngOnDestroy(): void {
    this.stopAllGalleryCycles();
    gsap.killTweensOf(this.cards?.toArray().map((card) => card.nativeElement) ?? []);
  }

  animateIn(direction = 1): void {
    const cards = this.cards?.toArray().map((card) => card.nativeElement) ?? [];
    animateCardsIn(cards, this.reduceMotion, direction);
  }

  get visibleProjects(): Project[] {
    return this.projects.slice(0, this.visibleProjectsCount);
  }

  get hasMoreProjects(): boolean {
    return this.visibleProjectsCount < this.projects.length;
  }

  showMoreProjects(): void {
    if (!this.hasMoreProjects) {
      return;
    }

    const previousCount = this.visibleProjectsCount;
    this.visibleProjectsCount = Math.min(
      this.visibleProjectsCount + 3,
      this.projects.length,
    );
    this.cdr.detectChanges();

    requestAnimationFrame(() => {
      const cards = this.cards.toArray().map((card) => card.nativeElement);
      animateCardsIn(cards.slice(previousCount), this.reduceMotion, 1);
    });
  }

  getGalleryImage(project: Project, slot: GallerySlot): string {
    const images = this.getProjectImages(project);
    if (!images.length) {
      return '';
    }

    const state = this.galleryStates.get(project.slug) ?? {
      currentIndex: 0,
      nextIndex: images.length > 1 ? 1 : 0,
      frontSlot: 'front' as GallerySlot,
    };

    return slot === state.frontSlot
      ? images[state.currentIndex] ?? images[0]
      : images[state.nextIndex] ?? images[0];
  }

  isGallerySlotVisible(project: Project, slot: GallerySlot): boolean {
    return this.galleryStates.get(project.slug)?.frontSlot === slot ||
      (!this.galleryStates.has(project.slug) && slot === 'front');
  }

  onProjectEnter(card: HTMLElement, project: Project): void {
    const grid = card.parentElement;
    if (!grid) {
      return;
    }

    const siblings = Array.from(grid.children).filter(
      (element) => element !== card,
    ) as HTMLElement[];

    gsap.killTweensOf([card, ...siblings]);

    // Explicit start value so GSAP can interpolate the filter.
    for (const sibling of siblings) {
      if (!sibling.style.filter) {
        sibling.style.filter = 'blur(0px) brightness(1)';
      }
    }

    gsap.to(card, {
      scale: 1.035,
      zIndex: 20,
      y: -8,
      boxShadow: '0 25px 55px rgba(0,0,0,0.45), 0 0 30px rgba(37,99,235,0.10)',
      duration: 0.45,
      ease: 'power3.out',
    });
    gsap.to(siblings, {
      scale: 0.985,
      opacity: 0.58,
      filter: 'blur(0.5px) brightness(0.72)',
      duration: 0.4,
      ease: 'power2.out',
    });

    const title = card.querySelector<HTMLElement>('[data-project-title]');
    const summary = card.querySelector<HTMLElement>('[data-project-summary]');
    const image = card.querySelector<HTMLElement>('[data-project-image-wrap]');

    if (title) {
      gsap.to(title, { x: 4, scale: 1.04, duration: 0.4, ease: 'power2.out' });
    }
    if (summary) {
      gsap.to(summary, { x: 2, duration: 0.4, ease: 'power2.out' });
    }
    if (image) {
      gsap.to(image, { scale: 1.035, duration: 0.7, ease: 'power2.out' });
    }

    this.startGalleryCycle(project, card);
  }

  onProjectMove(event: MouseEvent, card: HTMLElement): void {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    gsap.to(card, {
      rotationY: x * 4,
      rotationX: y * -4,
      transformPerspective: 900,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  onProjectLeave(card: HTMLElement, project: Project): void {
    const grid = card.parentElement;
    if (!grid) {
      return;
    }

    const siblings = Array.from(grid.children).filter(
      (element) => element !== card,
    ) as HTMLElement[];

    gsap.to(card, {
      scale: 1,
      zIndex: 1,
      y: 0,
      rotationX: 0,
      rotationY: 0,
      boxShadow: '0 0 0 rgba(0,0,0,0)',
      duration: 0.5,
      ease: 'power3.out',
    });
    gsap.to(siblings, {
      scale: 1,
      opacity: 1,
      filter: 'blur(0px) brightness(1)',
      clearProps: 'filter',
      duration: 0.45,
      ease: 'power2.out',
    });

    const title = card.querySelector<HTMLElement>('[data-project-title]');
    const summary = card.querySelector<HTMLElement>('[data-project-summary]');
    const image = card.querySelector<HTMLElement>('[data-project-image-wrap]');

    if (title) {
      gsap.to(title, { x: 0, scale: 1, duration: 0.4, ease: 'power2.inOut' });
    }
    if (summary) {
      gsap.to(summary, { x: 0, duration: 0.4, ease: 'power2.inOut' });
    }
    if (image) {
      gsap.to(image, { scale: 1, duration: 0.5, ease: 'power2.inOut' });
    }

    this.stopGalleryCycle(project.slug, card);
  }

  private initializeGalleryStates(): void {
    this.originalProjects.forEach((project) => {
      const images = this.getProjectImages(project);
      this.galleryStates.set(project.slug, {
        currentIndex: 0,
        nextIndex: images.length > 1 ? 1 : 0,
        frontSlot: 'front',
      });
    });
  }

  private getProjectImages(project: Project): string[] {
    const images = [project.coverImage, ...(project.gallery ?? [])].filter(
      Boolean,
    );
    return [...new Set(images)];
  }

  private startGalleryCycle(project: Project, card: HTMLElement): void {
    if (this.getProjectImages(project).length <= 1) {
      return;
    }
    this.stopGalleryCycle(project.slug);
    this.preloadImages(project);
    this.galleryTimers.set(
      project.slug,
      setInterval(() => this.advanceGallery(project, card), 1800),
    );
  }

  // Warm the cache so the crossfade never reveals an unloaded image.
  private preloadImages(project: Project): void {
    for (const url of this.getProjectImages(project)) {
      if (!this.preloaded.has(url)) {
        this.preloaded.add(url);
        new Image().src = url;
      }
    }
  }

  private advanceGallery(project: Project, card: HTMLElement): void {
    const images = this.getProjectImages(project);
    const state = this.galleryStates.get(project.slug);
    if (images.length <= 1 || !state) {
      return;
    }

    const nextIndex = (state.currentIndex + 1) % images.length;
    state.nextIndex = nextIndex;
    this.cdr.detectChanges();

    const frontImage = card.querySelector<HTMLElement>('[data-gallery-front]');
    const backImage = card.querySelector<HTMLElement>('[data-gallery-back]');
    if (!frontImage || !backImage) {
      return;
    }

    const hiddenSlot = state.frontSlot === 'front' ? backImage : frontImage;
    const visibleSlot = state.frontSlot === 'front' ? frontImage : backImage;
    gsap.set(hiddenSlot, { opacity: 0, scale: 1.08 });

    const timeline = gsap.timeline();
    timeline.to(hiddenSlot, {
      opacity: 1,
      scale: 1,
      duration: 0.75,
      ease: 'power2.inOut',
    }, 0);
    timeline.to(visibleSlot, {
      opacity: 0,
      scale: 0.98,
      duration: 0.75,
      ease: 'power2.inOut',
    }, 0);
    timeline.add(() => {
      state.currentIndex = nextIndex;
      state.nextIndex = (nextIndex + 1) % images.length;
      state.frontSlot = state.frontSlot === 'front' ? 'back' : 'front';
      this.cdr.detectChanges();
    });
  }

  private stopGalleryCycle(slug: string, card?: HTMLElement): void {
    const timer = this.galleryTimers.get(slug);
    if (timer) {
      clearInterval(timer);
    }
    this.galleryTimers.delete(slug);

    const state = this.galleryStates.get(slug);
    if (state) {
      state.currentIndex = 0;
      state.nextIndex = 1;
      state.frontSlot = 'front';
    }

    if (!card) {
      return;
    }
    const front = card.querySelector<HTMLElement>('[data-gallery-front]');
    const back = card.querySelector<HTMLElement>('[data-gallery-back]');
    if (front && back) {
      gsap.killTweensOf([front, back]);
      gsap.set(front, { opacity: 1, scale: 1 });
      gsap.set(back, { opacity: 0, scale: 1 });
    }
  }

  private stopAllGalleryCycles(): void {
    this.galleryTimers.forEach((timer) => clearInterval(timer));
    this.galleryTimers.clear();
    this.galleryStates.forEach((state) => {
      state.currentIndex = 0;
      state.nextIndex = 1;
      state.frontSlot = 'front';
    });
  }

  private shuffle<T>(array: T[]): T[] {
    for (let index = array.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [array[index], array[randomIndex]] = [array[randomIndex], array[index]];
    }
    return array;
  }
}