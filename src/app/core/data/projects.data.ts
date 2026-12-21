import { Project } from '../models/project.model';

export const PROJECTS: Project[] = [
  {
    slug: 'sanaye3i',
    title: 'Sanaye3i',
    summary:
      'Full-stack service marketplace connecting clients with skilled tradespeople in Egypt.',
    problem:
      'Finding reliable tradespeople for everyday home services can be difficult, especially when users have limited information about available workers and their services.',
    approach:
      'Built the frontend with Angular 19 using standalone components, reactive forms, JWT authentication, service and worker discovery, Arabic search, booking workflows, and role-based dashboards. Integrated the frontend with an Express.js backend and real-time messaging.',
    outcome:
      'Created a complete Arabic-first marketplace experience that allows clients to discover tradespeople, request services, manage bookings, and communicate with workers through a structured workflow.',
    stack: ['Angular 19', 'TypeScript', 'Express.js', 'JWT', 'Socket.IO', 'Tailwind CSS'],
    keyFeatures: [
      'In-app messaging with unread indicators and periodic message updates',
      'Fuzzy Arabic search engine using Levenshtein distance',
      'Multi-step registration and booking system',
      'Admin dashboard with analytics and audit logging',
      'End-to-end coupon and discount system',
    ],
    coverImage: '/images-Projects/sanaye3i/sanaye3i_nav.webp',
    liveUrl: 'https://sanaye3i-six.vercel.app',
    githubUrl: 'https://github.com/Aymaan-sai7/Root2Route',
    gallery: [
      '/images-Projects/sanaye3i/sanaye3i_nav.webp',
      '/images-Projects/sanaye3i/sanaye3i_logo_1.webp',
    ],
  },

  {
    slug: 'aegis',
    title: 'Aegis (SecureB2B)',
    summary:
      'B2B security dashboard for monitoring transactions and detecting suspicious activity.',
    problem:
      'B2B platforms handle large amounts of company and financial data, making it important to provide administrators with a clear interface for monitoring transactions, managing companies, and reviewing potential fraud.',
    approach:
      'Built the frontend dashboard from scratch with React and TypeScript, including a consistent design system, multi-step authentication, role-based access control, company management, transaction tracking, fraud risk visualization, reports, notifications, audit logs, and interactive data charts.',
    outcome:
      'Delivered a complete administrative dashboard connected to a Laravel API, giving different user roles dedicated workflows for managing companies, monitoring transactions, reviewing fraud risks, and analyzing platform activity.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Axios', 'ApexCharts'],
    keyFeatures: [
      'Login, OTP-based password recovery, and protected role-based navigation',
      'Role-based access control for Admins and Super Admins',
      'Company and financial transaction management',
      'Fraud risk visualization connected to the AI system',
      'Reports, notifications, and complete audit logs',
      'Interactive charts using real API data',
    ],
    coverImage: '/images-Projects/aegis/icon.webp',
    liveUrl: 'https://b2b-secure.vercel.app',
    githubUrl: 'https://github.com/Aymaan-sai7/B2B_Secure',
    gallery: ['/images-Projects/aegis/icon.webp'],
  },

  {
    slug: 'angora',
    title: 'Angora',
    summary: 'Responsive digital agency landing page built with HTML and CSS.',
    problem:
      'The project focused on turning a modern agency design into a clean, structured, and responsive website while maintaining consistent spacing, typography, and visual hierarchy.',
    approach:
      'Implemented the website from scratch using semantic HTML and CSS, focusing on responsive layouts, reusable styling patterns, structured sections, and accurate UI implementation across different screen sizes.',
    outcome:
      'Built a responsive agency landing page that helped strengthen my fundamentals in HTML, CSS, layout techniques, and translating visual designs into working interfaces.',
    stack: ['HTML5', 'CSS3'],
    keyFeatures: [
      'Responsive agency landing page',
      'Structured multi-section layout',
      'Clean typography and visual hierarchy',
      'Responsive layouts across screen sizes',
    ],
    coverImage: '/images-Projects/angora/angora_1.webp',
    liveUrl: 'https://lnkd.in/eyc_s48M',
    gallery: ['/images-Projects/angora/angora_2.webp'],
  },

  {
    slug: 'globaly',
    title: 'Globaly',
    summary: 'Responsive business consulting website built with HTML and CSS.',
    problem:
      'The project required creating a professional business website with clear content organization, visual hierarchy, and responsive layouts that work across different screen sizes.',
    approach:
      'Built the interface from scratch using HTML and CSS, focusing on structured sections, responsive layouts, typography, spacing, and consistent visual styling throughout the website.',
    outcome:
      'Created a professional consulting website while improving my understanding of responsive design, CSS layouts, and building structured multi-section web pages.',
    stack: ['HTML5', 'CSS3'],
    keyFeatures: [
      'Responsive business consulting layout',
      'Structured service and content sections',
      'Professional visual hierarchy',
      'Responsive design using CSS',
    ],
    coverImage: '/images-Projects/globaly/globaly_1.webp',
    liveUrl: 'https://lnkd.in/eVav5BKE',
    gallery: ['/images-Projects/globaly/globaly_2.webp'],
  },

  {
    slug: 'lo',
    title: 'L.O.',
    summary: 'Responsive creative agency website built with HTML and CSS.',
    problem:
      'The project focused on presenting a creative agency through a visually engaging interface while keeping the layout organized and responsive.',
    approach:
      'Implemented the website from scratch using HTML and CSS, with a focus on visual hierarchy, responsive layouts, section structure, spacing, and consistent styling.',
    outcome:
      'Built a responsive creative agency website that helped develop my frontend fundamentals and my ability to recreate polished layouts using HTML and CSS.',
    stack: ['HTML5', 'CSS3'],
    keyFeatures: [
      'Creative agency landing page',
      'Responsive multi-section layout',
      'Visual hierarchy and content organization',
      'Clean HTML and CSS implementation',
    ],
    coverImage: '/images-Projects/lo_1.webp',
    liveUrl: 'https://lnkd.in/eWbZdG5e',
    gallery: ['/images-Projects/lo_1.webp'],
  },
];
