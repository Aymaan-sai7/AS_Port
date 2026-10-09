import { Injectable } from '@angular/core';
import { SKILLS } from '../data/skills.data';
import { CERTIFICATES } from '../data/certificates.data';
import { Skill } from '../models/skill.model';
import { Certificate } from '../models/certificate.model';

@Injectable({ providedIn: 'root' })
export class ContentService {
  getSkills(): Skill[] {
    return SKILLS;
  }

  getCertificates(): Certificate[] {
    return CERTIFICATES;
  }
}
