import { BuildCase } from '../models/build.model';

export const BUILD_CASES: BuildCase[] = [
  {
    id: 'sanaye3i',
    name: 'Sanaye3i',
    tagline:
      'A bilingual home-services marketplace connecting clients with service professionals through role-based dashboards, guided bookings and in-app messaging.',
    topTech: [
      'Angular 19',
      'TypeScript',
      'RxJS',
      'Tailwind CSS',
      'Socket.IO Client',
      'Leaflet',
      'ApexCharts',
    ],
    context: 'DEPI Graduation Project',
    role: 'Frontend Developer',

    liveDemo: 'https://sanaye3i-six.vercel.app/',
    repoUrl: 'https://github.com/Aymaan-sai7/Sanaye3i',
    // videoUrl: 'https://youtu.be/XXXXXXXXXXX',

    features: [
      'Arabic and English interface with RTL/LTR direction switching',
      'Role-oriented experiences for clients, service professionals and admins',
      'Service discovery with trade, city and availability filters',
      'Multi-step service booking with address, schedule and coupon entry',
      'Booking status and work-stage tracking',
      'In-app conversations with unread-message indicators',
      'Admin dashboards for registrations, users, bookings, reviews, coupons and analytics',
      'Map-based location selection',
    ],

    implementation: [
      {
        label: 'Authentication & Role-based Navigation',
        description:
          'Connected the sign-in form to the authentication service, restored the signed-in user state, and routed users to the appropriate client, professional or admin experience. Protected routes use authentication and role guards. The frontend sends credentialed requests and stores the user profile; it does not persist a JWT bearer token.',
        codeSnippet: `return this.http
  .post<AuthResponse>(
    \`\${environment.apiUrl}/auth/login\`,
    { email, password },
    { withCredentials: true }
  )
  .pipe(
    tap((res) => this.setSession(res)),
    map((res) => res.user)
  );`,
        codeFilename: 'src/app/core/services/Auth.service.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Multi-step Booking Flow',
        description:
          'Implemented a guided booking flow that collects service details, address and location, appointment time, estimated work hours and optional coupon information before submitting the booking request.',
        codeSnippet: `const booking = {
  ...dto,
  status: 'pending' as BookingStatus,
  createdAt: new Date().toISOString(),
};

return this.http.post<Booking>(this.base, booking);`,
        codeFilename: 'src/app/core/services/bookings.service.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Booking Progress Tracking',
        description:
          'Represented booking states in the client and professional experiences, including pending, active, completed and cancelled bookings. Active work can also be displayed through stages such as on the way, in progress and done.',
        codeSnippet: `updateWorkStage(id: string, workStage: WorkStage): Observable<Booking> {
  return this.http.patch<Booking>(
    \`\${this.base}/\${id}/work-stage\`,
    { workStage }
  );
}`,
        codeFilename: 'src/app/core/services/bookings.service.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'In-app Messaging',
        description:
          'Built conversation and message flows with unread-message handling. The chat view refreshes messages by polling every four seconds; it is not implemented as a Socket.IO chat.',
        codeSnippet: `private startPolling(conversationId: string): void {
  this.pollingInterval = setInterval(() => {
    this.messagesService.getMessages(conversationId).subscribe({
      next: (msgs) => {
        if (msgs.length !== this.messages().length) {
          this.messages.set(msgs);
          this.shouldScroll = true;
        }
      },
    });
  }, 4000);
}`,
        codeFilename: 'src/app/features/pages/messages/chat/chat.component.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Live Admin Approval Counter',
        description:
          'Integrated the Socket.IO client in the admin interface to receive pending-approval count updates. This socket integration is for the admin counter, not user chat.',
        codeSnippet: `this.socket.on(
  'admin:pendingApprovalsChanged',
  (payload: { pendingApprovals: number }) => {
    this.adminService.setPendingApprovals(payload.pendingApprovals);
  }
);`,
        codeFilename: 'src/app/core/services/admin-socket.service.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Arabic RTL and English LTR',
        description:
          'Added Arabic and English language state, updating the document language and text direction when the selected language changes. The default language is Arabic.',
        codeSnippet: `effect(() => {
  const current = this._lang();
  const direction = this.dir();

  document.documentElement.setAttribute('lang', current);
  document.documentElement.setAttribute('dir', direction);
  localStorage.setItem(STORAGE_KEY, current);
});`,
        codeFilename: 'src/app/core/services/language.service.ts',
        codeLanguage: 'typescript',
      },
    ],

    challengesIntro:
      'The main frontend challenge was bringing distinct client, professional and admin workflows together while keeping booking states, conversation updates and Arabic/English layouts clear and consistent.',

    challengeItems: [
      {
        id: 'booking-flow',
        label: 'Multi-step Booking',
        problem:
          'A booking requires several related pieces of information, and users need to understand what remains before submitting a request.',
        approach:
          'Split the form into service details, address, scheduling and review steps. Added validation, time-slot selection, estimated hours, coupon handling and a final confirmation step.',
        technologies: ['Angular', 'TypeScript', 'Reactive Forms'],
      },
      {
        id: 'role-based-experiences',
        label: 'Role-based Experiences',
        problem:
          'Clients, service professionals and admins need different pages and actions within the same application.',
        approach:
          'Organized pages around role-specific layouts and used route guards to direct users to the appropriate experience.',
        technologies: ['Angular Router', 'TypeScript', 'Route Guards'],
      },
      {
        id: 'booking-lifecycle',
        label: 'Booking and Work Progress',
        problem:
          'Users need to distinguish a submitted request from an active job, a completed job or a cancelled one.',
        approach:
          'Used typed booking statuses and work-stage values in the frontend, with client and professional pages focused on the actions relevant to each role.',
        technologies: ['Angular', 'TypeScript', 'RxJS'],
      },
      {
        id: 'chat-updates',
        label: 'Conversation Updates',
        problem:
          'Users need to see new messages and unread-message counts while viewing their conversations.',
        approach:
          'Implemented message retrieval and unread handling through the messaging service. The open chat refreshes messages every four seconds.',
        technologies: ['Angular', 'TypeScript', 'RxJS'],
      },
      {
        id: 'bilingual-rtl',
        label: 'Bilingual RTL/LTR Interface',
        problem:
          'The interface needs to work naturally in Arabic as well as English, including the overall text direction.',
        approach:
          'Added a language service that updates the document language and direction and persists the selected language.',
        technologies: ['Angular', 'TypeScript', 'RTL/LTR'],
      },
      {
        id: 'admin-live-counter',
        label: 'Live Admin Counter',
        problem:
          'The admin interface needs to reflect changes to pending approvals without relying only on manual page refreshes.',
        approach:
          'Connected the admin approval counter to a Socket.IO event and updated the displayed count when that event arrives.',
        technologies: ['Socket.IO Client', 'Angular', 'TypeScript'],
      },
    ],

    qa: [
      {
        question: 'Why did you use Angular for this project?',
        answer:
          'The frontend uses Angular standalone components, dependency injection, signals, services and route guards to organize a multi-role application with client, professional and admin areas.',
      },
      {
        question: 'Does the application use Socket.IO for chat?',
        answer:
          'No. The chat retrieves messages through the messaging service and polls every four seconds while the conversation is open. The Socket.IO integration shown in the frontend updates the admin pending-approval counter.',
      },
      {
        question: 'How does the frontend handle user roles?',
        answer:
          'The authentication state exposes the current user and role. Angular route guards use that state to protect role-oriented pages and direct users to the relevant area.',
      },
      {
        question: 'How is the language direction handled?',
        answer:
          'The language service supports Arabic RTL and English LTR, updates the document language and direction, and saves the selected language.',
      },
      {
        question: 'What was a key frontend challenge?',
        answer:
          'Keeping the booking steps and statuses understandable across client and professional views, while also supporting role-specific navigation and a bilingual interface.',
      },
    ],

    responsiveShots: [
      {
        device: 'mobile',
        images: [
          'images-Projects/sanaye3i/mobile/sanaye3i-mobile.webp',
          'images-Projects/sanaye3i/mobile/register-mobile.webp',
          'images-Projects/sanaye3i/mobile/login-mobile.webp',
        ],
      },
      {
        device: 'desktop',
        images: [
          'images-Projects/sanaye3i/desktop/sanaye3i-desktop.webp',
          'images-Projects/sanaye3i/desktop/register-desktop.webp',
          'images-Projects/sanaye3i/desktop/login-desktop.webp',
        ],
      },
      {
        device: 'tablet',
        images: [
          'images-Projects/sanaye3i/tablet/sanaye3i-tablet.webp',
          'images-Projects/sanaye3i/tablet/register-tablet.webp',
          'images-Projects/sanaye3i/tablet/login-tablet.webp',
        ],
      },
    ],

    architectureNote:
      'Angular 19 standalone application with TypeScript, RxJS and signals; Angular Router and role guards; Tailwind CSS with component styles; Leaflet for map-based location selection; ApexCharts for analytics; and Socket.IO Client for the admin pending-approval counter.',
  },







  {
    id: 'aegis',
    name: 'Aegis',
    tagline:
      'AI-powered B2B security dashboard for company and admin management, transaction monitoring, and fraud-related analytics.',
    topTech: ['React 19', 'TypeScript 5.7', 'Tailwind CSS 4'],
    context: 'College Graduation Project',
    role: 'Frontend Developer',

    // No liveDemo: the README says the demo backend is not deployed.
    repoUrl: 'https://github.com/Aymaan-sai7/B2B_Secure',
    videoUrl: 'https://youtu.be/7OWTGUvS01Y?si=1iJNIvGKY-uc1iN1',

    overview:
      'Aegis (SecureB2B) is a React dashboard frontend for managing companies, transactions, administrators, and security-related metrics. It includes authentication and password-recovery screens, role-sensitive dashboard navigation, charts, tabular management views, and downloadable reports. The repository README describes a Laravel REST API backend; the backend implementation is not part of this frontend repository.',

    features: [
      'Company, transaction and administrator management with search, sort and row actions',
      'Dashboard summary metrics and ApexCharts visualizations',
      'CSV export and printable PDF reports',
      'Password recovery with email, four-digit OTP verification and reset',
      'Role-sensitive navigation with a super-admin area',
    ],

    implementation: [
      {
        label: 'Authentication and Password Recovery',
        description:
          'Implemented the login interface and connected it to the login API. The frontend stores the returned access token, refreshes the admin profile, and navigates to the dashboard. Separate forgot-password, four-digit OTP verification, and password-reset screens are also present. The OTP belongs to password recovery; the code does not show an MFA step during login.',
        codeSnippet: `export const loginAPI = async (data: {
  email: string;
  password: string;
}) => {
  const res = await api.post("/login", data);
  return res.data;
};`,
        codeFilename: 'src/services/authService.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Protected and Role-based Routes',
        description:
          'Separated public authentication routes from authenticated dashboard routes. ProtectedRoute checks for a token in localStorage. SuperAdminRoute waits for the admin profile and checks the returned roles before rendering nested admin routes. The sidebar also hides Admin Management from users who are not super admins. These are frontend access controls; the API must enforce authorization independently.',
        codeSnippet: `export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}`,
        codeFilename: 'src/routes/ProtectedRoute.tsx',
        codeLanguage: 'tsx',
      },
      {
        label: 'Authenticated API Client',
        description:
          'Centralized API requests in an Axios instance. A request interceptor attaches the stored bearer token. A response interceptor clears the token and redirects to login after non-login 401 responses. Domain-specific service modules provide admin, company, transaction, authentication, and dashboard operations.',
        codeSnippet: `api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = \`Bearer \${token}\`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);`,
        codeFilename: 'src/services/axios.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Dashboard Metrics and Charts',
        description:
          'Loaded dashboard summary metrics and chart datasets from the dashboard API. The interface displays company and transaction totals, pending companies, and the supplied fraud rate. Bar, line/area, and pie charts are implemented with ApexCharts. The frontend presents backend-provided fraud metrics; this repository does not contain the fraud-detection model or prove how those values are calculated.',
        codeSnippet: `export function useDashboardCharts() {
  const [charts, setCharts]   = useState<DashboardChartsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/dashboard/charts")
      .then((res) => setCharts(res.data.data))
      .catch(console.log)
      .finally(() => setLoading(false));
  }, []);

  return { charts, loading };
}`,
        codeFilename: 'src/services/DashboardService.ts',
        codeLanguage: 'typescript',
      },
      {
        label: 'Company and Transaction Management',
        description:
          'Built management pages with domain-specific services, searchable and sortable data, tables, forms in modals, confirmation dialogs, and loading skeletons. Transaction and admin table components support row navigation and per-row edit/delete menus. Mutations update the visible list before the request completes and reload data if the request fails.',
        codeSnippet: `const handleDelete = async (id: number) => {
  try {
    setData((prev) => prev.filter((t) => t.id !== id));
    await deleteTransaction(id);
    enqueueSnackbar("Transaction Deleted", { variant: "success" });
  } catch (err) {
    console.log(err);
    enqueueSnackbar("Delete Failed", { variant: "error" });
    fetchTransactions();
  }
};`,
        codeFilename: 'src/pages/CorePages/Transactions.tsx',
        codeLanguage: 'tsx',
      },
      {
        label: 'Reports and Export',
        description:
          'Added admin, company, transaction, and summary report views. CSV exports use Papa Parse in report hooks. Summary PDF export builds a report document in a new browser window and invokes the browser print dialog; it does not use a dedicated PDF-generation library.',
        codeSnippet: `const win = window.open("", "_blank");
if (!win) return;
win.document.write(printContent);
win.document.close();
win.print();`,
        codeFilename: 'src/components/Report/UseReport/SummaryUseReport.ts',
        codeLanguage: 'typescript',
      },
    ],

    challengesIntro:
      'Aegis brings company administration, transaction review, role-sensitive navigation, and security-related metrics into one operational dashboard. The frontend needs to make dense operational data scannable while keeping loading, error, and confirmation states clear.',

    challengeItems: [
      {
        id: 'access-control',
        label: 'Role-sensitive access',
        problem:
          'Dashboard pages and administrator-management features should not be presented as public or equally available to every account.',
        approach:
          'Used a token-based route wrapper for authenticated pages, a separate role-checking route for super-admin pages, and filtered the Admin Management sidebar item by the current admin role. Backend authorization is still required for actual security.',
        technologies: ['React', 'React Router 7', 'Context API'],
      },
      {
        id: 'password-recovery',
        label: 'Multi-step password recovery',
        problem:
          'Password recovery spans email submission, OTP entry and resend, and password reset rather than a single form.',
        approach:
          'Implemented separate screens and API calls for the recovery flow. The OTP screen verifies a four-digit code and offers a timed resend action. This is password-recovery verification, not evidence of MFA during login.',
        technologies: ['React', 'TypeScript', 'Axios'],
      },
      {
        id: 'fraud-analytics',
        label: 'Fraud-related dashboard data',
        problem:
          'Security metrics and transaction statuses need to be understandable without presenting the dashboard as if it itself implements the fraud model.',
        approach:
          'Displays the fraud rate returned by the dashboard API and uses summary cards, transaction tables, and ApexCharts visualizations. Fraud classification logic and the source of those metrics are backend responsibilities not verifiable in this frontend repository.',
        technologies: ['ApexCharts', 'React', 'TypeScript'],
      },
      {
        id: 'dense-dashboard',
        label: 'Operational data density',
        problem:
          'Company, admin, and transaction workflows contain enough rows and actions that unstructured data would be difficult to scan and manage.',
        approach:
          'Organized records into dedicated tables with search/sort toolbars, status badges, row actions, empty states, loading skeletons, and detail navigation. Forms and confirmations are presented through shared modal components.',
        technologies: ['React', 'Tailwind CSS 4', 'Framer Motion'],
      },
      {
        id: 'reliable-feedback',
        label: 'Mutation and loading feedback',
        problem:
          'Long-running requests and failed mutations need visible feedback so a dashboard does not appear frozen or silently lose user actions.',
        approach:
          'Uses loading flags and table/metric skeletons while fetching, notistack notifications for mutation results, and refreshes the relevant list after a failed optimistic deletion.',
        technologies: ['React', 'notistack', 'Tailwind CSS'],
      },
      {
        id: 'auth-boundaries',
        label: 'Frontend security boundaries',
        problem:
          'The frontend needs to maintain authenticated navigation and attach credentials to protected API requests.',
        approach:
          'Stores the access token in localStorage, adds it as a bearer token in Axios requests, and redirects after unauthorized API responses. This improves frontend flow but is not a substitute for server-side authorization or secure token-storage review.',
        technologies: ['Axios', 'Bearer token', 'React Router'],
      },
    ],

    qa: [
      {
        question:
          'Which React version and charting library does the project use?',
        answer:
          'The package manifest declares React 19. The dashboard chart components use ApexCharts through react-apexcharts; Chart.js and Recharts are not listed as project dependencies.',
      },
      {
        question: 'Does the login flow use MFA?',
        answer:
          'The repository includes login and a separate OTP verification flow for password recovery. I could not verify an MFA/OTP step after login from the implemented frontend flow.',
      },
      {
        question: 'Where does fraud detection happen?',
        answer:
          'The frontend displays dashboard fraud metrics and report fields received from the API. The fraud-detection algorithm and how those metrics are produced are not included in this frontend repository, so they should be attributed to the backend only if its implementation confirms that.',
      },
      {
        question: 'How is access controlled?',
        answer:
          'The frontend checks for a locally stored token on protected routes and checks the admin role for super-admin pages and navigation. These checks control the UI; the backend must independently authorize protected API operations.',
      },
      {
        question: 'How are reports exported?',
        answer:
          'Report hooks generate CSV output and create printable HTML for PDF export by opening a browser window and calling window.print(). The project does not list a PDF-generation package.',
      },
    ],

    responsiveShots: [
      {
        device: 'desktop',
        images: [
          '/images-Projects/aegis/desktop/desk-1.webp',
          '/images-Projects/aegis/desktop/desk-2.webp',
          '/images-Projects/aegis/desktop/desk-3.webp',
          '/images-Projects/aegis/desktop/desk-4.webp',
        ],
      },
      {
        device: 'mobile',
        images: [],
      },
      {
        device: 'tablet',
        images: [
          '/images-Projects/aegis/tablet/tab-1.webp',
          '/images-Projects/aegis/tablet/tab-2.webp',
          '/images-Projects/aegis/tablet/tab-3.webp',
          '/images-Projects/aegis/tablet/tab-4.webp',
        ],
      },
    ],

    architectureNote:
      'React 19 + TypeScript 5.7 + Tailwind CSS 4 + Vite + React Router 7 + React Context + Axios + ApexCharts + Framer Motion. The repository README identifies a Laravel REST API backend. The frontend source is in this repository; backend internals are not available here.',
  },
];
