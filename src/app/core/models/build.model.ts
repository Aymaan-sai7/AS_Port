export type CodeLanguage =
  | 'typescript'
  | 'tsx'
  | 'csharp'
  | 'sql'
  | 'html'
  | 'css';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface ImplementationHighlight {
  label: string;
  description: string;
  codeSnippet?: string;
  codeFilename?: string;
  codeLanguage?: CodeLanguage;
  screenshot?: string;
}

export interface ChallengeItem {
  id: string;
  label: string;
  problem: string;
  approach: string;
  technologies?: string[];
}

export interface QAItem {
  question: string;
  answer: string;
}

export interface ResponsiveShot {
  device: DeviceType;
  images: string[];
}

export interface BuildCase {
  id: string;
  name: string;
  tagline: string;
  topTech: string[];
  context: string;
  role: string;
  liveDemo?: string;
  repoUrl?: string;
  videoUrl?: string;
  overview?: string;
  features?: string[];
  implementation: ImplementationHighlight[];
  challengesIntro: string;
  challengeItems: ChallengeItem[];
  qa: QAItem[];
  responsiveShots: ResponsiveShot[];
  architectureNote?: string;
}