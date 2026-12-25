import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import gsap from 'gsap';
import { AppIconComponent } from '../../../../shared/icons';
import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';
import { CertificatesTabComponent } from './certificates-tab/certificates-tab.component';
import { ProjectsTabComponent } from './projects-tab/projects-tab.component';
import { SkillsTabComponent } from './skills-tab/skills-tab.component';

type TabId = 'projects' | 'certificates' | 'skills';

@Component({
  selector: 'app-portfolio-showcase',
  standalone: true,
  imports: [
    AnimatedBackgroundComponent,
    AppIconComponent,
    CertificatesTabComponent,
    ProjectsTabComponent,
    SkillsTabComponent,
  ],
  templateUrl: './portfolio-showcase.component.html',
})
export class PortfolioShowcaseComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('sectionRoot')
  sectionRootRef!: ElementRef<HTMLElement>;

  @ViewChild('tabsContainer')
  tabsContainerRef!: ElementRef<HTMLElement>;

  @ViewChild('contentStage')
  contentStageRef!: ElementRef<HTMLElement>;

  @ViewChild('tabIndicator')
  tabIndicatorRef!: ElementRef<HTMLElement>;

  @ViewChildren('tabButton')
  tabButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  @ViewChild(ProjectsTabComponent)
  private projectsTab?: ProjectsTabComponent;

  @ViewChild(CertificatesTabComponent)
  private certificatesTab?: CertificatesTabComponent;

  @ViewChild(SkillsTabComponent)
  private skillsTab?: SkillsTabComponent;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  activeTab: TabId = 'projects';

  private sectionObserver?: IntersectionObserver;
  private sectionHasEntered = false;
  private fragmentUpdateTimer?: ReturnType<typeof setTimeout>;
  private pendingTabFragment: TabId | null = null;
  reduceMotion = false;

  ngOnInit(): void {
    this.route.fragment
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fragment) => {
        clearTimeout(this.fragmentUpdateTimer);
        this.pendingTabFragment = null;
        const tab = this.tabFromFragment(fragment);
        if (tab && tab !== this.activeTab) {
          this.changeTab(tab, false);
        }
      });
  }

  ngAfterViewInit(): void {
    this.reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (this.reduceMotion) {
      this.setReducedMotionState();
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      this.sectionHasEntered = true;
      this.runSectionEntrance();
      return;
    }

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting || this.sectionHasEntered) {
          return;
        }
        this.sectionHasEntered = true;
        this.runSectionEntrance();
        this.sectionObserver?.disconnect();
      },
      { threshold: 0 },
    );

    this.sectionObserver.observe(this.sectionRootRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
    clearTimeout(this.fragmentUpdateTimer);
    gsap.killTweensOf(this.sectionRootRef?.nativeElement);
    gsap.killTweensOf(this.tabsContainerRef?.nativeElement);
    gsap.killTweensOf(this.contentStageRef?.nativeElement);
  }

  private setReducedMotionState(): void {
    this.sectionHasEntered = true;
    gsap.set(this.tabsContainerRef.nativeElement, {
      y: 0,
    });
    gsap.set(this.contentStageRef.nativeElement, {
      y: 0,
    });
    this.updateTabIndicator(true);
  }

  private runSectionEntrance(): void {
    const tabs = this.tabsContainerRef.nativeElement;
    const stage = this.contentStageRef.nativeElement;
    const timeline = gsap.timeline();

    timeline.to(tabs, {
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
    timeline.add(() => {
      this.updateTabIndicator();
      this.animateCurrentContentIn();
    }, '-=0.15');

    gsap.fromTo(
      this.tabButtons.map((button) => button.nativeElement),
      { y: 14, scale: 0.92 },
      {
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'back.out(1.4)',
      },
    );

    gsap.fromTo(
      stage,
      { y: 30 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power3.out',
      },
    );
  }

  setTab(tab: TabId): void {
    this.changeTab(tab, true);
  }

  onTabKeydown(event: KeyboardEvent, index: number): void {
    let next = index;

    if (event.key === 'ArrowRight') {
      next = (index + 1) % this.tabButtons.length;
    } else if (event.key === 'ArrowLeft') {
      next = (index - 1 + this.tabButtons.length) % this.tabButtons.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = this.tabButtons.length - 1;
    } else {
      return;
    }

    event.preventDefault();

    const tabs: TabId[] = ['projects', 'certificates', 'skills'];
    const tab = tabs[next];
    this.setTab(tab);
    this.tabButtons.toArray()[next]?.nativeElement.focus();
  }

  private changeTab(tab: TabId, updateFragment: boolean): void {
    if (tab === this.activeTab) {
      if (updateFragment) {
        this.updateFragment(tab);
      }
      return;
    }

    if (!this.sectionHasEntered) {
      this.activeTab = tab;
      if (updateFragment) {
        this.updateFragment(tab);
      }
      return;
    }

    const direction = this.getTabDirection(this.activeTab, tab);
    this.activeTab = tab;
    if (updateFragment) {
      this.updateFragment(tab);
    }
    this.cdr.detectChanges();

    requestAnimationFrame(() => {
      const stage = this.contentStageRef.nativeElement;
      gsap.killTweensOf(stage);
      gsap.set(stage, { x: 0, y: 0, scale: 1, filter: 'blur(0px)' });
      this.updateTabIndicator();
      this.animateCurrentContentIn(direction);
    });
  }

  private tabFromFragment(fragment: string | null): TabId | null {
    if (
      fragment === 'projects' ||
      fragment === 'certificates' ||
      fragment === 'skills'
    ) {
      return fragment;
    }
    return null;
  }

  private updateFragment(tab: TabId): void {
    clearTimeout(this.fragmentUpdateTimer);

    if (this.route.snapshot.fragment === tab) {
      this.pendingTabFragment = null;
      return;
    }

    this.pendingTabFragment = tab;
    this.fragmentUpdateTimer = setTimeout(() => {
      const fragment = this.pendingTabFragment;
      this.pendingTabFragment = null;
      if (!fragment) {
        return;
      }

      void this.router.navigate([], {
        relativeTo: this.route,
        fragment,
        replaceUrl: true,
      });
    }, 100);
  }

  private getTabDirection(from: TabId, to: TabId): number {
    const order: TabId[] = ['projects', 'certificates', 'skills'];
    return order.indexOf(to) > order.indexOf(from) ? 1 : -1;
  }

  private animateCurrentContentIn(direction = 1): void {
    if (this.activeTab === 'projects') {
      this.projectsTab?.animateIn(direction);
    } else if (this.activeTab === 'certificates') {
      this.certificatesTab?.animateIn(direction);
    } else {
      this.skillsTab?.animateIn(direction);
    }
  }

  private updateTabIndicator(immediate = false): void {
    const indicator = this.tabIndicatorRef?.nativeElement;
    const buttons = this.tabButtons?.toArray();
    if (!indicator || !buttons?.length) {
      return;
    }

    const activeIndex =
      this.activeTab === 'projects'
        ? 0
        : this.activeTab === 'certificates'
          ? 1
          : 2;
    const button = buttons[activeIndex]?.nativeElement;
    if (!button) {
      return;
    }

    const container = this.tabsContainerRef.nativeElement.querySelector(
      '[data-tabs-inner]',
    ) as HTMLElement | null;
    if (!container) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const x = buttonRect.left - containerRect.left;

    if (immediate || this.reduceMotion) {
      gsap.set(indicator, {
        x,
        width: buttonRect.width,
        opacity: 1,
      });
      return;
    }

    gsap.to(indicator, {
      x,
      width: buttonRect.width,
      opacity: 1,
      duration: 0.5,
      ease: 'power3.out',
    });
  }
}
