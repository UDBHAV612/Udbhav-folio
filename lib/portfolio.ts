// Source: Udbhav_Chabbra_Resume.pdf. Null URLs are intentionally not rendered.
export const portfolio = {
  name: "Udbhav Chabbra",
  initials: "UC",
  location: "Hyderabad, India",
  email: "udbhavchabbra.uc@gmail.com",
  phone: "+91 9949030000",
  headline: "I build AI products, end to end.",
  intro:
    "Applied AI and full-stack developer in Hyderabad. I work across the model, the backend and the interface, and I'm finishing a degree in Computer Science and Data Science.",
  resume: "/Udbhav_Chabbra_Resume.pdf",
  socials: {
    linkedin: "https://www.linkedin.com/in/udbhav-chabbra-b3bb812b8",
    github: "https://github.com/UDBHAV612" as string | null,
  }, // GitHub profile supplied by Udbhav; LinkedIn and email verified in resume.
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null, // TODO: set your deployed origin.
  experience: [
    {
      organization: "HCLTech",
      role: "Project Intern",
      duration: "Oct 2025 to Jan 2026",
      location: "Virtual",
      description: "AI-powered physical & mental health monitoring",
      contributions: [
        "Contributed to a health monitoring application using machine learning, Generative AI, and agent-based workflows.",
        "Developed backend AI modules for mood analysis, wellness recommendations, anomaly detection, and automated weekly health summaries.",
        "Supported API integration, debugging, testing, technical documentation, and collaborative feature development.",
      ],
      technologies: ["Python", "FastAPI", "Machine Learning", "Generative AI"],
    },
  ],
  education: [
    {
      institution: "Mahatma Gandhi Institute of Technology (MGIT)",
      degree: "B.Tech, Computer Science and Data Science",
      period: "2023 to 2027",
      result: "8.77 CGPA",
    },
  ],
  // Edit the category labels and item arrays here; the skills grid follows automatically.
  skills: [
    {
      category: "Programming languages",
      items: ["Java", "Python", "JavaScript", "TypeScript", "SQL", "C"],
    },
    {
      category: "Frontend development",
      items: ["Next.js", "React", "HTML", "CSS", "Tailwind CSS"],
    },
    {
      category: "Backend development",
      items: ["Node.js", "Express.js", "FastAPI", "REST APIs"],
    },
    {
      category: "AI & machine learning",
      items: [
        "Machine Learning",
        "Generative AI",
        "LLMs",
        "Scikit-learn",
        "Data Analysis",
      ],
    },
    {
      category: "Databases & ORM",
      items: ["PostgreSQL", "MySQL", "MongoDB", "Prisma", "Drizzle ORM"],
    },
    {
      category: "Tools & platforms",
      items: ["Git", "GitHub", "Docker", "Postman", "VS Code"],
    },
  ],
  concepts: [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "DBMS",
    "API Integration",
    "Debugging & Testing",
  ],
  certifications: [
    {
      title:
        "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
      issuer: "Oracle University",
      detail: "Oct 2025",
    },
    {
      title: "The Complete Python Bootcamp: From Zero to Hero in Python",
      issuer: "Udemy",
      detail: "22.5 hours",
    },
  ],
};
export type ProjectScreenshot = {
  // Real application captures only; paths are relative to public/.
  src: `/images/${string}` | `/screenshots/${string}`;
  alt: string;
  caption: string;
  width: number;
  height: number;
};
export type TechnicalDecision = { title: string; detail: string };
export type Project = {
  slug: string;
  name: string;
  category: string;
  status: "Built" | "In development";
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  architecture: string[];
  decisions: TechnicalDecision[];
  challenges: string[];
  lessons: string[];
  screenshots: ProjectScreenshot[];
  github: string | null;
  demo: string | null;
};
export const projects: Project[] = [
  // Source: adstudio-ai/README.md. Status and limits below mirror that README.
  {
    slug: "adstudio-ai",
    name: "AdStudio AI",
    category: "Advert production",
    status: "In development",
    summary:
      "A production console where AI agents plan and assemble adverts, and nothing moves forward without a person's approval.",
    problem:
      "Generative tools can make an advert quickly, but they also invent claims, distort logos and spend money without asking.",
    solution:
      "Building a production system where specialised AI agents plan and assemble the advert, and work stops at human checkpoints. It currently runs offline with mock generation. Paid cloud generation is switched off.",
    features: [
      "Workflow of specialised AI agents, from brief to edit",
      "Human approval checkpoints that cannot be disabled",
      "Exact logo placement in post-production, never drawn by AI",
      "Budget limits with an automatic freeze on unexpected charges",
      "Compliance checks that block final delivery when they fail",
    ],
    stack: ["Python", "SQLite", "FFmpeg", "LangGraph", "React"],
    architecture: [
      "Logo, photos and brief",
      "AI agents plan the storyboard",
      "A person approves it",
      "Generation adapters and local post-production",
    ],
    github: null,
    demo: null,
    decisions: [
      {
        title: "Approval is tied to the exact storyboard",
        detail:
          "An approval is bound to the storyboard's content, assets and budget policy. Change any of them and it needs approving again.",
      },
      {
        title: "Logos are composited, not generated",
        detail:
          "Image models distort logos, so the real file is overlaid in post-production.",
      },
      {
        title: "Spending is off by default",
        detail:
          "Paid generation is disabled by default, and dry runs can never become publishable.",
      },
    ],
    challenges: [],
    lessons: [],
    screenshots: [
      {
        src: "/images/adstudio/governance.png",
        alt: "AdStudio governance screen with a campaign budget ledger and five registered AI model routes",
        caption: "Governance: budget limits and the AI models a campaign may use. Demo data.",
        width: 2880,
        height: 1680,
      },
      {
        src: "/images/adstudio/production.png",
        alt: "AdStudio production monitor listing planning, video and voice jobs with their states",
        caption: "Production monitor: every AI job, its spending limit and its approval. Demo data.",
        width: 2880,
        height: 1680,
      },
      {
        src: "/images/adstudio/approvals.png",
        alt: "AdStudio approvals inbox with two requests waiting for review",
        caption: "Approvals: every request is tied to exact content and a spending cap. Demo data.",
        width: 2880,
        height: 1680,
      },
    ],
  },
  {
    slug: "bakeflow-ai",
    name: "BakeFlow AI",
    category: "Bakery operations",
    status: "In development",
    summary:
      "Connecting bakery orders, recipes, and inventory in one practical operations platform.",
    problem:
      "Bakery operations involve connected workflows: orders, recipes, ingredients, production planning, purchasing, and customer history.",
    solution:
      "Building a full-stack SaaS-style platform that connects these workflows with business insights and business-aware AI assistance.",
    features: [
      "Order-based inventory reservation",
      "Automatic ingredient consumption and stock movements",
      "Recipe snapshots",
      "Business-aware AI assistance",
      "Orders, production planning, purchasing, and customer history",
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "REST APIs"],
    architecture: [
      "Next.js + TypeScript application",
      "REST APIs",
      "Prisma data access",
      "PostgreSQL database",
    ],
    github: null,
    demo: null,
    decisions: [
      {
        title: "Order-based inventory reservation",
        detail:
          "Implemented inventory reservation against orders, alongside automatic ingredient consumption and stock movements.",
      },
      {
        title: "Recipe snapshots",
        detail:
          "Implemented recipe snapshots within the bakery operations platform.",
      },
      {
        title: "Business-aware assistance",
        detail: "Integrated business-aware AI assistance into the platform.",
      },
    ],
    // TODO: add only source-backed project retrospectives.
    challenges: [],
    lessons: [],
    screenshots: [
      {
        src: "/images/bakeflow/dashboard.png",
        alt: "BakeFlow home screen with today's pickups, upcoming orders and what needs attention",
        caption: "Home: pickups, orders to prepare and payments to collect. Demo data.",
        width: 2560,
        height: 1494,
      },
      {
        src: "/images/bakeflow/production.png",
        alt: "BakeFlow baking plan listing products to make over the next seven days",
        caption: "Production: what to bake, worked out from confirmed orders. Demo data.",
        width: 2560,
        height: 1494,
      },
      {
        src: "/images/bakeflow/shopping-list.png",
        alt: "BakeFlow shopping list comparing stock with what upcoming orders need",
        caption: "Shopping list: what to buy, how much and the likely cost. Demo data.",
        width: 2560,
        height: 1494,
      },
      {
        src: "/images/bakeflow/ingredients.png",
        alt: "BakeFlow ingredients screen with available stock, recipe cost and stock status",
        caption: "Ingredients: live stock and the cost used in recipes. Demo data.",
        width: 2560,
        height: 1494,
      },
    ],
  },
  {
    slug: "complaint-management",
    name: "Intelligent Complaint Management",
    category: "Complaint routing",
    status: "Built",
    summary:
      "Turning incoming complaints into routed, trackable tickets with machine learning.",
    problem:
      "Incoming complaints need to reach the appropriate department and remain trackable after submission.",
    solution:
      "Built a TF-IDF and linear-model complaint classifier, exposed through FastAPI and integrated with a Node.js/Express backend.",
    features: [
      "Machine-learning complaint classification",
      "Automatic department routing",
      "Generated ticket IDs",
      "Complaint status tracking",
    ],
    stack: ["Python", "TF-IDF", "FastAPI", "Node.js", "Express.js"],
    architecture: [
      "Complaint input",
      "TF-IDF + linear model via FastAPI",
      "Node.js / Express integration",
      "Department assignment + ticket tracking",
    ],
    github: null,
    demo: null,
    decisions: [
      {
        title: "TF-IDF and a linear model",
        detail:
          "Used TF-IDF with a linear model for machine-learning complaint classification.",
      },
      {
        title: "FastAPI prediction service",
        detail:
          "Exposed the classifier through FastAPI and integrated it with a Node.js/Express backend.",
      },
      {
        title: "Routing with ticket tracking",
        detail:
          "The backend generates ticket IDs, assigns departments, and tracks complaint status.",
      },
    ],
    // TODO: add only source-backed project retrospectives and real captures.
    challenges: [],
    lessons: [],
    screenshots: [],
  },
  // Source: qr-print/README.md. Status and limits below mirror that README.
  {
    slug: "qr-print",
    name: "QR Print",
    category: "Self-service printing",
    status: "In development",
    summary:
      "A self-service booth for Xerox shops: scan a code, upload a PDF, pay by UPI, collect the pages.",
    problem:
      "In a Xerox shop, customers queue to hand over files and the shopkeeper handles every job by hand.",
    solution:
      "Building a booth where customers upload, choose print settings and pay from their own phone, while the shopkeeper watches the queue and steps in for exceptions. Payments run in test mode and printing uses a simulated printer for now.",
    features: [
      "PDF upload from a phone after scanning the booth's code",
      "Print preferences and UPI checkout in test mode",
      "Live queue for the shopkeeper",
      "Print agent that recovers after a crash without printing a job twice",
      "Documents deleted after printing, expiry or failure",
    ],
    stack: ["Next.js", "TypeScript", "FastAPI", "Python", "PostgreSQL"],
    architecture: [
      "Customer's phone",
      "Next.js app and FastAPI service",
      "Verified payment puts the job in the queue",
      "Print agent at the shop",
    ],
    github: null,
    demo: null,
    decisions: [
      {
        title: "Uncertain prints go to a person",
        detail:
          "If the system can't tell whether a job reached the printer, it asks the shopkeeper instead of printing again.",
      },
      {
        title: "Customer files don't linger",
        detail:
          "Uploaded PDFs are removed once a job is submitted, expires or fails.",
      },
    ],
    challenges: [],
    lessons: [],
    screenshots: [
      {
        src: "/images/qrprint/upload.png",
        alt: "QR Print upload screen on a phone, with steps for upload, customise and pay, and collect",
        caption: "Upload: the first of three steps on the customer's phone.",
        width: 1170,
        height: 2532,
      },
    ],
  },
  // Source: frigga-opstrack/README.md and its public repository.
  {
    slug: "opstrack",
    name: "OpsTrack",
    category: "Incident management",
    status: "Built",
    summary:
      "An incident dashboard that follows a service problem from first report to resolution, with its full history.",
    problem:
      "When a service breaks, teams need one place to see what is open, who has it and how long fixes take.",
    solution:
      "Built a MERN application for registering services, triaging incidents and measuring time to resolve. It was developed with AI coding agents, and the repository documents which agent did what and how each part was checked.",
    features: [
      "Incidents with severity, assignee and status history",
      "Filters by service, status and severity, plus title search",
      "Mean time to resolve for the current results",
      "Services can be removed without losing past incidents",
    ],
    stack: ["MongoDB", "Express.js", "React", "Node.js", "Vite"],
    architecture: [
      "React dashboard served by Vite",
      "Express JSON API",
      "Mongoose models",
      "MongoDB with embedded status history",
    ],
    github: "https://github.com/UDBHAV612/opstrack",
    demo: null,
    decisions: [
      {
        title: "Creation and deletion can't collide",
        detail:
          "If a service is deleted while an incident is being created, a reservation on the service decides the order, so no incident is lost.",
      },
      {
        title: "Recovery before serving",
        detail:
          "Unfinished reservations are recovered on startup, before the API accepts requests.",
      },
    ],
    challenges: [],
    lessons: [],
    screenshots: [
      {
        src: "/images/opstrack/incidents.png",
        alt: "OpsTrack dashboard with nine incidents, four still open, and a mean time to resolve of 2 hours 37 minutes",
        caption: "Incidents: what is open, who has it and how long fixes take. Demo data.",
        width: 2360,
        height: 1376,
      },
      {
        src: "/images/opstrack/detail.png",
        alt: "OpsTrack incident detail for a payments problem, with assignee and status history",
        caption: "One incident, with its full status history. Demo data.",
        width: 2360,
        height: 1376,
      },
    ],
  },
  {
    slug: "personal-finance",
    name: "Personal Finance Manager",
    category: "Personal budgeting",
    status: "Built",
    summary:
      "A clearer view of everyday finances through income, expense, and budget tracking.",
    problem:
      "Personal finances require a consolidated view of income, expenses, and budgets.",
    solution:
      "Developed a responsive full-stack application with financial tracking and dashboards.",
    features: [
      "Income tracking",
      "Expense tracking",
      "Budget management",
      "Responsive dashboards",
    ],
    stack: ["Next.js", "React", "Tailwind CSS", "Drizzle ORM", "PostgreSQL"],
    architecture: [
      "Next.js + React interface",
      "Tailwind CSS responsive styling",
      "Drizzle ORM",
      "PostgreSQL database",
    ],
    github: null,
    demo: null,
    decisions: [
      {
        title: "Responsive application interface",
        detail: "Built the interface with Next.js, React, and Tailwind CSS.",
      },
      {
        title: "PostgreSQL with Drizzle ORM",
        detail:
          "Used PostgreSQL and Drizzle ORM in the full-stack application.",
      },
      {
        title: "Tracking and dashboards",
        detail:
          "Combined income, expense, and budget tracking with dashboards.",
      },
    ],
    // TODO: add only source-backed project retrospectives and real captures.
    challenges: [],
    lessons: [],
    screenshots: [],
  },
];
