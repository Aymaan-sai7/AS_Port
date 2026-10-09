import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { NavigationEnd, Router, RouterLink } from '@angular/router';

import { filter } from 'rxjs';

import gsap from 'gsap';
import { AppIconComponent } from '../../icons';

interface NavLink {
  label: string;
  path: string;
  fragment?: string;
}

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [AppIconComponent, RouterLink],
  templateUrl: './nav.component.html',
})
export class NavComponent implements AfterViewInit, OnDestroy {
  @ViewChild('navRoot')
  navRootRef!: ElementRef<HTMLElement>;

  private readonly router = inject(Router);

  readonly whatsappUrl = 'https://wa.me/201032949361';

  readonly links: NavLink[] = [
    { label: 'About', path: '/', fragment: 'about' },
    { label: 'Build', path: '/', fragment: 'what-i-can' },
    { label: 'Work', path: '/projects', fragment: 'projects' },
    { label: 'Skills', path: '/projects', fragment: 'skills' },
    { label: 'Journey', path: '/', fragment: 'journey' },
  ];

  readonly menuOpen = signal(false);

  /** السكشن اللي واقف عليه حالياً في الهوم (scroll-spy) */
  readonly activeSection = signal<string | null>(null);

  private readonly url = signal(this.router.url);

  private spy?: IntersectionObserver;

  private spyTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        this.url.set(e.urlAfterRedirects);
        this.menuOpen.set(false);
        this.scheduleSpy();
      });
  }

  ngAfterViewInit(): void {
    this.scheduleSpy();

    const nav = this.navRootRef.nativeElement;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(nav, { opacity: 1, y: 0 });
      return;
    }

    gsap.fromTo(
      nav,
      { opacity: 0, y: -24 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
    );
  }

  ngOnDestroy(): void {
    clearTimeout(this.spyTimer);
    this.spy?.disconnect();
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }

  isActive(link: NavLink): boolean {
    const path = this.currentPath();

    if (link.path === '/' && link.fragment) {
      return path === '/' && this.activeSection() === link.fragment;
    }

    if (link.fragment) {
      return path === link.path && this.currentFragment() === link.fragment;
    }

    return path === link.path || path.startsWith(`${link.path}/`);
  }

  private currentPath(): string {
    return this.url().split(/[?#]/)[0];
  }

  private currentFragment(): string | null {
    const fragment = this.url().split('#')[1]?.split('?')[0];
    return fragment ? decodeURIComponent(fragment) : null;
  }

  private scheduleSpy(): void {
    clearTimeout(this.spyTimer);
    // استنى شوية عشان سكاشن الصفحة تتعمل في الـDOM
    this.spyTimer = setTimeout(() => this.observeSections(), 200);
  }

  private observeSections(): void {
    this.spy?.disconnect();
    this.activeSection.set(null);

    if (this.currentPath() !== '/') {
      return;
    }

    const ids = [
      ...this.links
        .filter((l) => l.path === '/' && l.fragment)
        .map((l) => l.fragment as string),
      'contact',
    ];

    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);

    if (!sections.length) {
      return;
    }

    // شريط رفيع في نص الشاشة: السكشن اللي بيعدّي منه هو الـactive
    this.spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id);
          } else if (this.activeSection() === entry.target.id) {
            this.activeSection.set(null);
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    sections.forEach((el) => this.spy!.observe(el));
  }
}
