import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  QueryList,
  ViewChildren,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { Certificate } from '../../../../../core/models/certificate.model';
import { ContentService } from '../../../../../core/services/content.service';
import { AppIconComponent } from '../../../../../shared/icons';
import { animateCardsIn } from '../tab-animations';

@Component({
  selector: 'app-certificates-tab',
  standalone: true,
  imports: [AppIconComponent],
  templateUrl: './certificates-tab.component.html',
  styleUrl: './certificates-tab.component.css',
})
export class CertificatesTabComponent implements AfterViewInit {
  @Input() reduceMotion = false;

  @ViewChildren('animatedCard')
  private cards!: QueryList<ElementRef<HTMLElement>>;

  private readonly content = inject(ContentService);
  readonly certificates: Certificate[] = this.content.getCertificates();

  private readonly flippedCertIndices = new Set<number>();

  ngAfterViewInit(): void {
    if (this.reduceMotion) {
      gsap.set(this.cards.toArray().map((card) => card.nativeElement), {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      });
    }
  }

  animateIn(direction = 1): void {
    const cards = this.cards?.toArray().map((card) => card.nativeElement) ?? [];
    animateCardsIn(cards, this.reduceMotion, direction);
  }

  isCertFlipped(index: number): boolean {
    return this.flippedCertIndices.has(index);
  }

  toggleCertFlip(index: number, flipperEl: HTMLElement): void {
    const willFlip = !this.flippedCertIndices.has(index);
    if (willFlip) {
      this.flippedCertIndices.add(index);
    } else {
      this.flippedCertIndices.delete(index);
    }

    const targetRotation = willFlip ? 180 : 0;
    if (this.reduceMotion) {
      gsap.set(flipperEl, { rotationY: targetRotation });
      return;
    }
    gsap.to(flipperEl, {
      rotationY: targetRotation,
      duration: 0.75,
      ease: 'power3.inOut',
    });
  }

  onCertificateEnter(card: HTMLElement): void {
    if (this.reduceMotion) {
      return;
    }
    gsap.to(card, {
      y: -7,
      scale: 1.015,
      duration: 0.35,
      ease: 'power2.out',
    });
  }

  onCertificateLeave(card: HTMLElement): void {
    gsap.to(card, {
      y: 0,
      scale: 1,
      duration: 0.4,
      ease: 'power2.inOut',
    });
  }
}
