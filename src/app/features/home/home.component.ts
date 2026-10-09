import { Component } from '@angular/core';
import { HeroComponent } from './sections/hero/hero.component';
import { AboutComponent } from './sections/about/about.component';
import { PortfolioShowcaseComponent } from './sections/portfolio-showcase/portfolio-showcase.component';
import { ContactComponent } from './sections/contact/contact.component';
import { TimelineComponent } from './sections/timeline/timeline.component';
import { WhatICanBuildComponent } from './sections/what-i-can/what-i-can.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, AboutComponent, PortfolioShowcaseComponent, ContactComponent, TimelineComponent, WhatICanBuildComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {}
