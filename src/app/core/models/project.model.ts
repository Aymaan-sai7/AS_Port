export interface Project {
  slug: string;
  title: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  stack: string[];
  keyFeatures: string[];
  coverImage: string;
  gallery?: string[];
  liveUrl?: string;
  githubUrl?: string;
}
