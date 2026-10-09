import { TimelineItem } from '../models/timeline.model';

export const TIMELINE: TimelineItem[] = [
  {
    id: 'thebes-academy',
    name: 'Computer Science Student',
    role: 'B.Sc. Computer Science',
    period: '2022 – 2026',
    description:
      'Studied Computer Science with a focus on programming, software engineering, databases, algorithms, and web development.',
    highlights: [
      'Built a strong foundation in programming, OOP, databases, and software engineering',
      'Worked on academic and practical software projects throughout the degree',
      'Graduation project: Aegis (SecureB2B) — B2B security and fraud monitoring dashboard',
    ],
  },

  {
    id: 'massa',
    name: 'Massa',
    role: 'Summer Training — Front-End Fundamentals',
    period: 'May – Jul 2023',
    description:
      'Completed a 120-hour summer training program covering frontend development fundamentals and early professional preparation for a career in web development.',
    highlights: [
      'Learned the fundamentals of HTML, CSS, and JavaScript',
      'Practiced building and structuring basic web pages and user interfaces',
      'Learned Git and GitHub fundamentals for project management and collaboration',
      'Gained an introduction to frontend development and web development workflows',
      'Learned how to build and present a professional portfolio and CV',
    ],
  },

  {
    id: 'frontend-self-learning',
    name: 'Frontend Development',
    role: 'Self-Learning',
    period: 'Summer 2024',
    description:
      'Started a focused journey into frontend development through self-learning, hands-on practice, and building real interfaces from scratch.',
    highlights: [
      'Learned through online resources, practical exercises, and continuous experimentation',
      'Strengthened HTML and CSS skills by building responsive interfaces',
      'Started using JavaScript to add interactivity to web pages',
      'Built early projects including Angora, Globaly, and L.O.',
    ],
  },

  {
    id: 'nti-web-designer',
    name: 'NTI',
    role: 'Web Designer Training Program',
    period: 'May – Aug 2025',
    description:
      'Completed a 120-hour web design training program focused on responsive interfaces, JavaScript, APIs, and practical frontend development.',
    highlights: [
      'Worked with HTML5, CSS3, JavaScript, and Bootstrap',
      'Built responsive layouts and interactive web pages',
      'Worked with APIs and real data fetching',
      'Developed an e-commerce project as part of the training',
      'Practiced teamwork and client-oriented project development',
    ],
  },

  {
    id: 'nti-mean-stack',
    name: 'NTI',
    role: 'MEAN Stack Training',
    period: 'Aug – Oct 2025',
    description:
      'Completed an intensive MEAN Stack training program covering Angular development, backend technologies, databases, and frontend-backend integration.',
    highlights: [
      'Worked with Angular, TypeScript, Node.js, Express.js, and MongoDB',
      'Built REST API integrations between frontend and backend',
      'Applied Angular components, services, routing, and forms',
      'Worked with databases and backend fundamentals',
      'Completed practical full-stack project work',
    ],
  },

  {
    id: 'amit-uiux',
    name: 'AMIT Learning — Creativa & ITIDA',
    role: 'UI/UX Training Program',
    period: '2025',
    description:
      'Completed a UI/UX training program focused on design thinking, user experience, interface design, and creating practical digital experiences.',
    highlights: [
      'Learned UI/UX fundamentals and Design Thinking',
      'Worked with Figma to create interface designs and prototypes',
      'Applied UX principles to improve interface structure and usability',
      'Developed a stronger understanding of the connection between design and frontend development',
    ],
  },

  {
    id: 'depi-angular-track',
    name: 'DEPI',
    role: 'Front-End Angular Track',
    period: 'Nov 2025 – Jul 2026',
    description:
      'Completed an intensive Front-End Angular track focused on building modern, responsive web applications using Angular and TypeScript.',
    highlights: [
      'Worked with Angular 19 and standalone components',
      'Applied TypeScript, RxJS, reactive forms, routing, and API integration',
      'Built real-world frontend features and application workflows',
      'Worked with Git, GitHub, Tailwind CSS, and backend integration',
      'Graduation project: Sanaye3i — full-stack service marketplace',
    ],
  },

  {
    id: 'sanaye3i-project',
    name: 'Sanaye3i',
    role: 'Frontend Developer — DEPI Graduation Project',
    period: '2026',
    description:
      'Worked as a frontend developer on Sanaye3i, a full-stack service marketplace connecting clients with skilled tradespeople in Egypt.',
    highlights: [
      'Built the frontend using Angular 19, TypeScript, and Tailwind CSS',
      'Implemented authentication, booking workflows, dashboards, and responsive interfaces',
      'Integrated REST APIs and real-time messaging with Socket.IO',
      'Worked as part of a team to deliver a complete full-stack application',
    ],
  },

  {
    id: 'aegis-project',
    name: 'Aegis (SecureB2B)',
    role: 'Frontend Developer — College Graduation Project',
    period: '2026',
    description:
      'Worked as a frontend developer on Aegis, a B2B security dashboard developed as the college graduation project at Thebes Academy.',
    highlights: [
      'Built the dashboard from scratch using React, TypeScript, and Tailwind CSS',
      'Implemented Login, OTP/MFA, password reset, and protected routes',
      'Implemented role-based access for Admin and Super Admin users',
      'Built transaction monitoring, fraud risk visualization, reports, notifications, and audit logs',
    ],
  },
];
