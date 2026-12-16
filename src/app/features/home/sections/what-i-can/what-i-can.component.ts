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

import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import gsap from 'gsap';

import { BUILD_CASES } from '../../../../core/data/build.data';

import { BuildCase, DeviceType } from '../../../../core/models/build.model';

import { AnimatedBackgroundComponent } from '../../../../shared/animated-background/animated-background.component';
import { CodeCardComponent } from '../../../../shared/code-card/code-card.component';
import { AppIconComponent } from '../../../../shared/icons';

type BuildDetailTab =
  | 'implementation'
  | 'challenges'
  | 'demo'
  | 'responsive'
  | 'questions';

const YT_REGEX =
  /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/;

function extractYouTubeId(url?: string): string | null {
  return url?.match(YT_REGEX)?.[1] ?? null;
}

@Component({
  selector: 'app-what-i-can-build',
  standalone: true,
  imports: [AnimatedBackgroundComponent, CodeCardComponent, AppIconComponent],
  templateUrl: './what-i-can.component.html',
  styleUrls: [
    './what-i-can.component.css',
    './what-i-can-details.component.css',
  ],
})
export class WhatICanBuildComponent implements AfterViewInit, OnDestroy {
  private readonly sanitizer = inject(DomSanitizer);

  readonly projects: BuildCase[] = BUILD_CASES;

  readonly devices: DeviceType[] = ['mobile', 'tablet', 'desktop'];

  private readonly allTabs: {
    id: BuildDetailTab;
    label: string;
  }[] = [
    { id: 'implementation', label: 'Build' },
    { id: 'challenges', label: 'Challenges' },
    { id: 'demo', label: 'Demo' },
    { id: 'responsive', label: 'Responsive' },
    { id: 'questions', label: 'Questions' },
  ];

  activeProjectIndex = 0;

  activeChallengeId = this.projects[0]?.challengeItems[0]?.id ?? '';

  expandedQAIndex: number | null = null;

  activeDevice: DeviceType = 'mobile';

  activeShotIndex = 0;

  activeDetailTab: BuildDetailTab = 'implementation';

  videoEmbedUrl: SafeResourceUrl | null = null;

  @ViewChild('sectionRoot')
  sectionRootRef!: ElementRef<HTMLElement>;

  @ViewChild('headerBlock')
  headerBlockRef!: ElementRef<HTMLElement>;

  @ViewChild('projectList')
  projectListRef!: ElementRef<HTMLElement>;

  @ViewChild('detailPanel')
  detailPanelRef!: ElementRef<HTMLElement>;

  @ViewChildren('projectTab')
  projectTabs!: QueryList<ElementRef<HTMLElement>>;

  private observer?: IntersectionObserver;

  private entranceTimeline?: gsap.core.Timeline;

  private panelTimeline?: gsap.core.Timeline;

  private hasAnimated = false;

  private reducedMotion = false;

  get activeProject(): BuildCase {
    return this.projects[this.activeProjectIndex] ?? this.projects[0];
  }

  /** Tabs that actually have content for the active project. */
  get detailTabs(): { id: BuildDetailTab; label: string }[] {
    const project = this.activeProject;

    return this.allTabs.filter((tab) => {
      if (tab.id === 'demo') {
        return !!extractYouTubeId(project.videoUrl);
      }

      if (tab.id === 'responsive') {
        return project.responsiveShots.some((s) => s.images.length > 0);
      }

      return true;
    });
  }

  get activeChallenge() {
    return (
      this.activeProject.challengeItems.find(
        (item) => item.id === this.activeChallengeId,
      ) ?? this.activeProject.challengeItems[0]
    );
  }

  get activeChallengeNumber(): number {
    const activeChallenge = this.activeChallenge;

    if (!activeChallenge) {
      return 0;
    }

    return (
      this.activeProject.challengeItems.findIndex(
        (item) => item.id === activeChallenge.id,
      ) + 1
    );
  }

  /** Devices that have at least one screenshot. */
  get availableDevices(): DeviceType[] {
    return this.devices.filter((d) =>
      this.activeProject.responsiveShots.some(
        (s) => s.device === d && s.images.length > 0,
      ),
    );
  }

  get deviceImages(): string[] {
    return (
      this.activeProject.responsiveShots.find(
        (s) => s.device === this.activeDevice,
      )?.images ?? []
    );
  }

  get currentResponsiveShot(): string | undefined {
    return this.deviceImages[this.activeShotIndex] ?? this.deviceImages[0];
  }

  selectShot(index: number): void {
    this.activeShotIndex = index;
  }

  get videoId(): string | null {
    return extractYouTubeId(this.activeProject.videoUrl);
  }

  get videoThumb(): string {
    return `https://i.ytimg.com/vi/${this.videoId}/hqdefault.jpg`;
  }

  sidebarTech(project: BuildCase): string[] {
    return project.topTech.slice(0, 3);
  }

  sectionNumber(id: BuildDetailTab): string {
    const index = this.detailTabs.findIndex((tab) => tab.id === id);

    return (index + 1).toString().padStart(2, '0');
  }

  playVideo(): void {
    const id = this.videoId;

    if (!id) {
      return;
    }

    // The id is validated by YT_REGEX (11 safe characters),
    // so trusting this URL is safe.
    this.videoEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    );
  }

  ngAfterViewInit(): void {
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (this.reducedMotion) {
      this.setInitialState();
      return;
    }

    this.setInitialState();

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
        threshold: 0.01,
        rootMargin: '100px 0px',
      },
    );

    this.observer.observe(this.sectionRootRef.nativeElement);
  }

  private setInitialState(): void {
    gsap.set(
      [
        this.headerBlockRef.nativeElement,
        this.projectListRef.nativeElement,
        this.detailPanelRef.nativeElement,
      ],
      {
        opacity: this.reducedMotion ? 1 : 0,
        x: 0,
        y: this.reducedMotion ? 0 : 10,
      },
    );
  }

  private runEntrance(): void {
    const tabs = this.projectTabs.toArray().map((tab) => tab.nativeElement);

    gsap.set(tabs, {
      opacity: 0,
      x: -12,
    });

    this.entranceTimeline = gsap.timeline({
      delay: 0.08,
    });

    this.entranceTimeline
      .to(this.headerBlockRef.nativeElement, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
      })
      .to(
        this.projectListRef.nativeElement,
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        '-=0.3',
      )
      .to(
        tabs,
        {
          opacity: 1,
          x: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: 'power2.out',
        },
        '-=0.22',
      )
      .to(
        this.detailPanelRef.nativeElement,
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        '-=0.25',
      );
  }

  switchProject(index: number): void {
    if (
      index < 0 ||
      index >= this.projects.length ||
      this.activeProjectIndex === index
    ) {
      return;
    }

    const direction = index > this.activeProjectIndex ? 1 : -1;

    this.activeProjectIndex = index;

    this.activeChallengeId = this.activeProject.challengeItems[0]?.id ?? '';

    this.expandedQAIndex = null;

    // Must come after activeProjectIndex is updated,
    // so availableDevices reads the new project.
    this.activeDevice = this.availableDevices[0] ?? 'mobile';

    this.activeShotIndex = 0;

    this.videoEmbedUrl = null;

    this.activeDetailTab = 'implementation';

    this.animatePanel(direction);
  }

  private animatePanel(direction: number): void {
    if (this.reducedMotion) {
      return;
    }

    this.panelTimeline?.kill();

    this.panelTimeline = gsap.timeline();

    this.panelTimeline
      .to(this.detailPanelRef.nativeElement, {
        opacity: 0,
        x: direction * 18,
        duration: 0.18,
        ease: 'power2.in',
      })
      .set(this.detailPanelRef.nativeElement, {
        x: direction * -18,
      })
      .to(this.detailPanelRef.nativeElement, {
        opacity: 1,
        x: 0,
        duration: 0.45,
        ease: 'power3.out',
      });
  }

  selectDetailTab(tab: BuildDetailTab): void {
    if (this.activeDetailTab === tab) {
      return;
    }

    this.activeDetailTab = tab;

    this.expandedQAIndex = null;

    this.videoEmbedUrl = null;

    this.activeShotIndex = 0;

    if (this.reducedMotion) {
      return;
    }

    gsap.fromTo(
      this.detailPanelRef.nativeElement,
      {
        opacity: 0.72,
        y: 6,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        ease: 'power2.out',
      },
    );
  }

  onDetailTabKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }

    event.preventDefault();

    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex =
      (index + offset + this.detailTabs.length) % this.detailTabs.length;
    const nextTab = this.detailTabs[nextIndex];

    this.selectDetailTab(nextTab.id);

    requestAnimationFrame(() => {
      document.getElementById(`case-tab-${nextTab.id}`)?.focus();
    });
  }

  onProjectEnter(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    gsap.to(element, {
      x: 5,
      duration: 0.2,
      ease: 'power2.out',
    });
  }

  onProjectLeave(element: HTMLElement): void {
    if (this.reducedMotion) {
      return;
    }

    if (element.dataset['active'] === 'true') {
      return;
    }

    gsap.to(element, {
      x: 0,
      duration: 0.2,
      ease: 'power2.out',
    });
  }

  setChallenge(id: string): void {
    if (this.activeChallengeId === id) {
      return;
    }

    this.activeChallengeId = id;
  }

  toggleQA(index: number): void {
    this.expandedQAIndex = this.expandedQAIndex === index ? null : index;
  }

  selectDevice(device: DeviceType): void {
    if (this.activeDevice === device) {
      return;
    }

    this.activeDevice = device;

    this.activeShotIndex = 0;
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();

    this.entranceTimeline?.kill();

    this.panelTimeline?.kill();
  }
}