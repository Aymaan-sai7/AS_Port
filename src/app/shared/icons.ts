import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { siFacebook, siGithub, siInstagram } from 'simple-icons';

const SIMPLE_ICON_PATHS = {
  facebook: siFacebook.path,
  github: siGithub.path,
  instagram: siInstagram.path,
} as const;

const LINKEDIN_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.476-.899 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

interface IconDefinition {
  content: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  linecap?: string;
  linejoin?: string;
  viewBox?: string;
}

const ICON_DEFINITIONS = {
  externalLink: {
    content:
      '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><path d="M15 3h6v6" /><path d="M10 14 21 3" />',
  },
  arrowUpRight: {
    content: '<path d="M7 17 17 7" /><path d="M8 7h9v9" />',
  },
  arrowRight: {
    content: '<path d="M5 12h13" /><path d="m13 6 6 6-6 6" />',
  },
  arrowLeft: {
    content: '<path d="M19 12H5" /><path d="m12 19-7-7 7-7" />',
  },
  chevronRight: {
    content: '<path d="m9 18 6-6-6-6" />',
  },
  chevronUp: {
    content: '<path d="m18 15-6-6-6 6" />',
  },
  chevronsHorizontal: {
    content: '<path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" />',
  },
  badgeCheck: {
    content:
      '<path d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /><path d="m9 14-1 7 4-2 4 2-1-7" />',
  },
  refreshCw: {
    content: '<path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" />',
  },
  refreshCcw: {
    content: '<path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 3v6h6" />',
  },
  grid: {
    content:
      '<rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />',
  },
  menu: {
    content: '<path d="M4 8h16M4 16h16" />',
  },
  close: {
    content: '<path d="m6 6 12 12M18 6 6 18" />',
  },
  whatsapp: {
    fill: 'currentColor',
    stroke: 'none',
    content:
      '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.121.553 4.113 1.523 5.84L0 24l6.336-1.494A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-1.968 0-3.807-.577-5.354-1.57l-.384-.238-3.766.887.9-3.674-.25-.379A9.708 9.708 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />',
  },
  send: {
    fill: 'currentColor',
    stroke: 'none',
    content: '<path d="M2 21l21-9L2 3v7l15 2-15 2z" />',
  },
  email: {
    content: '<rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" />',
  },
  phone: {
    content:
      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />',
  },
  location: {
    content:
      '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  },
  check: {
    content: '<path data-success-check d="M20 6 9 17l-5-5" />',
  },
  arrowUp: {
    content: '<path d="M12 19V5" /><path d="m5 12 7-7 7 7" />',
  },
  download: {
    content:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  },
  play: {
    fill: 'currentColor',
    stroke: 'none',
    content: '<path d="M8 5v14l11-7z" />',
  },
  mobile: {
    content: '<rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" />',
  },
  tablet: {
    content: '<rect x="4" y="2" width="16" height="20" rx="2" /><path d="M11 18h2" />',
  },
  desktop: {
    content: '<rect x="2" y="4" width="20" height="14" rx="2" /><path d="M8 21h8M12 18v3" />',
  },
  linkedin: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    stroke: 'none',
    content: `<path d="${LINKEDIN_PATH}" />`,
  },
  github: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    stroke: 'none',
    content: `<path d="${SIMPLE_ICON_PATHS.github}" />`,
  },
  facebook: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    stroke: 'none',
    content: `<path d="${SIMPLE_ICON_PATHS.facebook}" />`,
  },
  instagram: {
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    stroke: 'none',
    content: `<path d="${SIMPLE_ICON_PATHS.instagram}" />`,
  },
} as const satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof ICON_DEFINITIONS;

export interface SkillIconInfo {
  file: string;
  glowHex: string | null;
  needsLightChip: boolean;
}

const SKILL_ICONS: Record<string, SkillIconInfo> = {
  Angular: { file: 'angular.svg', glowHex: 'DD0031', needsLightChip: false },
  React: { file: 'react.svg', glowHex: '61DAFB', needsLightChip: false },
  TypeScript: { file: 'typescript.svg', glowHex: '007ACC', needsLightChip: false },
  JavaScript: { file: 'javascript.svg', glowHex: 'F0DB4F', needsLightChip: false },
  HTML5: { file: 'html5.svg', glowHex: 'E44D26', needsLightChip: false },
  CSS3: { file: 'css3.svg', glowHex: '1572B6', needsLightChip: false },
  'Tailwind CSS': { file: 'tailwindcss.svg', glowHex: '38BDF8', needsLightChip: false },
  Bootstrap: { file: 'bootstrap.svg', glowHex: '7952B3', needsLightChip: false },
  RxJS: { file: 'rxjs.svg', glowHex: 'E32186', needsLightChip: false },
  'Node.js': { file: 'nodejs.svg', glowHex: '339933', needsLightChip: false },
  'Express.js': { file: 'express.svg', glowHex: null, needsLightChip: true },
  MongoDB: { file: 'mongodb.svg', glowHex: '47A248', needsLightChip: false },
  'Socket.IO': { file: 'socketio.svg', glowHex: null, needsLightChip: true },
  Git: { file: 'git.svg', glowHex: 'F34F29', needsLightChip: false },
  GitHub: { file: 'github.svg', glowHex: null, needsLightChip: true },
  Figma: { file: 'figma.svg', glowHex: 'A259FF', needsLightChip: false },
};

export function getSkillIcon(skillName: string): SkillIconInfo | null {
  return SKILL_ICONS[skillName] ?? null;
}

// One SafeHtml per icon, so [innerHTML] gets the same object every change detection.
const SAFE_CONTENT_CACHE = new Map<string, SafeHtml>();

@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.viewBox]="viewBox"
      [attr.width]="size"
      [attr.height]="size"
      [attr.fill]="definition.fill ?? 'none'"
      [attr.stroke]="definition.stroke ?? 'currentColor'"
      [attr.stroke-width]="strokeWidth ?? definition.strokeWidth ?? 2"
      [attr.stroke-linecap]="definition.linecap ?? 'round'"
      [attr.stroke-linejoin]="definition.linejoin ?? 'round'"
      aria-hidden="true"
      focusable="false"
      [innerHTML]="content"
    ></svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }
    `,
  ],
})
export class AppIconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() size: number | string = 24;
  @Input() strokeWidth?: number;

  private readonly sanitizer: DomSanitizer;

  constructor(sanitizer: DomSanitizer) {
    this.sanitizer = sanitizer;
  }

  get definition(): IconDefinition {
    return ICON_DEFINITIONS[this.name];
  }

  get viewBox(): string {
    return this.definition.viewBox ?? '0 0 24 24';
  }

  get content(): SafeHtml {
    let safe = SAFE_CONTENT_CACHE.get(this.name);
    if (!safe) {
      safe = this.sanitizer.bypassSecurityTrustHtml(this.definition.content);
      SAFE_CONTENT_CACHE.set(this.name, safe);
    }
    return safe;
  }
}