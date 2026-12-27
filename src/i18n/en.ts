import type { JourneyStage } from "@/data/journey";
import type { SkillGroup } from "@/data/skills";

export const en = {
  meta: {
    siteName: "Saeful Rohman Portfolio",
    keywords:
      "Saeful Rohman, Software Engineer, Fullstack Developer, AI Engineer, Autonomous Agents, Game Developer, Three.js Portfolio, Informatics Engineering",
    homeTitle: "Saeful Rohman | Code, Multiverse & Singularity Portfolio",
    homeDescription:
      "Interactive 3D cosmic storytelling portfolio of Saeful Rohman, a fullstack software engineer building web platforms, mobile apps, games, and autonomous AI agents.",
    aboutTitle: "About | Saeful Rohman",
    aboutDescription:
      "About Saeful Rohman, a fullstack software engineer active in game development and AI engineering building autonomous agents.",
    contactTitle: "Contact | Saeful Rohman",
    contactDescription:
      "Get in touch with Saeful Rohman for collaborations, projects, or conversations about mobile, fullstack, games, and AI.",
    certificatesTitle: "Credentials & Certificates | Saeful Rohman",
    certificatesDescription:
      "Official verified cloud, mobile, and software engineering certificates from AWS, Dicoding, devcert.id, and Google.",
    workTitle: "Selected Work | Saeful Rohman",
    workDescription:
      "Shipped projects across mobile, fullstack web, game development, and autonomous AI engineering.",
    galleryTitle: "Chronicles | Saeful Rohman",
    galleryDescription:
      "Chronicles of speaking engagements, developer workshops, AI research milestones, and community activities.",
  },
  common: {
    skipToContent: "Skip to main content",
    homeAria: "Saeful Rohman Home",
    languageSwitchTo: "ID: Switch language to Bahasa Indonesia",
    languageSwitchShort: "ID",
  },
  nav: {
    home: "Home",
    work: "Work",
    gallery: "Gallery",
    credentials: "Credentials",
    about: "About",
    primaryAria: "Primary navigation",
    mobileAria: "Mobile navigation",
    openTerminalAria: "Open interactive terminal",
    openTerminalTitle: "Open terminal",
    transmitBrief: "Transmit brief",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  footer: {
    signalLabel: "Signal Channel Open",
    headingBefore: "Say hello,",
    headingAccent: "across the void.",
    paragraph:
      "Fullstack platforms, mobile applications, autonomous AI agents, or game systems. Direct inbox, human response.",
    coordinatesLabel: "Coordinates",
    externalLabel: "External Nodes",
    links: {
      home: "Home",
      work: "Selected Work",
      gallery: "Chronicles",
      credentials: "Credentials",
      about: "About",
      contact: "Contact",
    },
    copyright: "Jakarta, Indonesia (UTC+7)",
    tagline: "singularity.",
  },
  stage: {
    pauseLabel: "Pause 3D",
    playLabel: "Play 3D",
    pauseAria: "Pause 3D cosmos simulation",
    resumeAria: "Play 3D cosmos simulation",
  },
  space: {
    pauseLabel: "Pause Space",
    playLabel: "Play Space",
    pauseAria: "Pause Space background starfield",
    resumeAria: "Play Space background starfield",
  },
  home: {
    heroSubtitle: "Fullstack, Autonomous AI & Interactive Worlds.",
    scrollToEnter: "Scroll to enter",
    artifactsButton: "Artifacts",
    genesis: {
      kicker: "Chapter 01 · Genesis",
      titleBefore: "One spark expands into a",
      titleAccent: "constellation.",
      paragraph:
        "What started as late-night self-taught scripts grew into a connected filament of formal computer science, production deployments, and autonomous agent pipelines.",
      collaborators: [
        {
          tag: "01 / For Founders",
          body: "Who need an engineer able to design, architect, ship, and iterate like a complete product unit.",
        },
        {
          tag: "02 / For Engineering Teams",
          body: "Who want production AI agents and resilient backends rather than brittle prototype demos.",
        },
        {
          tag: "03 / For Builders",
          body: "Who treat code as craft and care deeply about clean systems, speed, and readable interfaces.",
        },
      ],
    },
    multiverse: {
      kicker: "Chapter 02 · The Multiverse",
      titleBefore: "Four parallel",
      titleAccent: "galaxies.",
      paragraph:
        "Rather than specializing in a single narrow layer, four distinct engineering realms formed in parallel. Click any galaxy below to pilot the 3D camera directly into its spiral arms.",
    },
    incursion: {
      kicker: "Chapter 03 · Incursion",
      titleBefore: "When deterministic code",
      titleAccent: "collides with agency.",
      paragraph:
        "In cosmic physics, an incursion happens when two universes occupy the same space. In modern software, classical systems architecture now collides directly with autonomous reasoning agents.",
      lawPrefix: "LAW",
      laws: [
        {
          n: "01",
          title: "Modular Systems",
          body: "Small pieces with explicit seams so any module can be replaced without the architecture collapsing.",
        },
        {
          n: "02",
          title: "Velocity with Craft",
          body: "Ship weekly, refine monthly, prune quarterly. Speed is an engineering discipline, not a shortcut.",
        },
        {
          n: "03",
          title: "Architecture First",
          body: "Data schemas, state boundaries, and API contracts pay compounding dividends across a product's life.",
        },
        {
          n: "04",
          title: "Autonomy by Default",
          body: "When a workflow repeats predictably, encode it into deterministic tools and verifiable agent loops.",
        },
        {
          n: "05",
          title: "Designer's Hands",
          body: "Typography, space, and motion clarify complex logic. Interfaces should communicate before a user clicks.",
        },
        {
          n: "06",
          title: "Own the Feedback Loop",
          body: "Telemetry, hypothesis, experiment, ship. Software only matures when measured against real user friction.",
        },
        {
          n: "07",
          title: "Agents Over Static Screens",
          body: "Software is shifting from passive forms to autonomous systems that plan, invoke tools, and deliver outcomes.",
        },
        {
          n: "08",
          title: "SOLID Foundations",
          body: "Clean boundaries keep multi-agent and fullstack systems maintainable as complexity scales.",
        },
      ],
    },
    singularity: {
      kicker: "Chapter 04 · The Singularity",
      titleBefore: "Gravity well of",
      titleAccent: "unified craft.",
      paragraph:
        "Out of the incursion collapses a single center of gravity: mobile, web, games, and AI fused into one runtime. Drag inside the observation deck below to orbit the 3D singularity.",
    },
    horizon: {
      kicker: "Chapter 05 · Event Horizon · Selected Work",
      titleBefore: "Captured",
      titleAccent: "artifacts.",
      archiveCta: "Explore full archive",
    },
    beyond: {
      kicker: "Chapter 06 · Beyond the Horizon",
      titleBefore: "Through the wormhole,",
      titleAccent: "proof & signal.",
      paragraph:
        "Real-world speaking sessions, verified engineering certifications, downloadable dossier, and an open frequency for what we build next.",
    },
  },
  journey: [
    {
      id: "high-school",
      year: "2019 - 2022",
      tag: "Node 01 · First Spark",
      title: "High School",
      place: "SMA · Computer & Informatics Track",
      description:
        "Started self-teaching HTML, CSS, JavaScript, and Android basics. Late-night hackathon clubs, learning version control, and building a school information system from scratch.",
      highlights: [
        "First Android app",
        "Self-taught JS & Git",
        "Built school info-system",
      ],
    },
    {
      id: "mahasiswa",
      year: "2022 - 2026",
      tag: "Node 02 · Constellation",
      title: "Graduate in Informatics Engineering",
      place: "Teknik Informatika · GPA 3.83",
      description:
        "Graduated with a 3.83 GPA in Informatics Engineering. Formal grounding in algorithms, systems, networking, and software architecture while shipping mobile apps, fullstack platforms, and Unity/Godot games.",
      highlights: [
        "Graduated with GPA 3.83",
        "Algorithms, Systems & DB",
        "Fullstack capstone builds",
      ],
    },
    {
      id: "apprenticeship",
      year: "2024",
      tag: "Node 03 · Field Orbit",
      title: "Software Engineering Apprenticeship",
      place: "Industry Placement · Production Team",
      description:
        "Worked inside a production engineering team shipping live software. Code reviews, CI/CD pipelines, design handoffs, incremental releases, and startup execution.",
      highlights: [
        "Production deploys",
        "Agile & Scrum",
        "Cross-functional handoffs",
      ],
    },
    {
      id: "ai-engineer",
      year: "2024 - Present",
      tag: "Node 04 · Autonomous Shift",
      title: "AI Engineer & Automation Builder",
      place: "Agents · LLM Pipelines · Tool-Use",
      description:
        "Architecting autonomous AI agents, retrieval pipelines, and orchestration flows that connect language models to browsers, APIs, and real business logic.",
      highlights: [
        "AI agent orchestration",
        "RAG & tool-use",
        "Workflow automation",
      ],
    },
    {
      id: "mastery",
      year: "Ongoing",
      tag: "Node 05 · Convergence",
      title: "Shipping at the Intersection",
      place: "Mobile · Fullstack · Games · AI",
      description:
        "Operating across product design, systems engineering, and AI. Designing end-to-end from relational schema and API contracts to tactile motion and agent prompts.",
      highlights: [
        "Systems architecture",
        "Design engineering",
        "High-velocity delivery",
      ],
    },
  ] satisfies JourneyStage[],
  skills: [
    {
      label: "Mobile Development",
      tag: "01",
      items: [
        "Flutter / Dart",
        "React Native",
        "Kotlin · Android",
        "Swift · iOS basics",
        "Push · Deep links · Offline sync",
      ],
    },
    {
      label: "Fullstack Web",
      tag: "02",
      items: [
        "Next.js · React",
        "Node · TypeScript · tRPC",
        "Postgres · Prisma",
        "Tailwind · Framer Motion",
        "Vercel · Docker",
      ],
    },
    {
      label: "Game Development",
      tag: "03",
      items: [
        "Unity · C#",
        "Godot · GDScript",
        "Shader basics · Juicy physics",
        "Release pipelines",
      ],
    },
    {
      label: "AI Engineering",
      tag: "04",
      items: [
        "LLM orchestration",
        "Autonomous agents · tool-use",
        "RAG · Vector DBs",
        "Prompt engineering",
        "Workflow automation (n8n / Zapier)",
      ],
    },
  ] satisfies SkillGroup[],
  realms: {
    "01": {
      sector: "GALAXY α · POCKET ORBIT",
      narrative:
        "Tactile handheld applications engineered for offline resilience, deep-link routing, push orchestration, and responsive gesture physics.",
    },
    "02": {
      sector: "GALAXY β · CORE ARCHITECTURE",
      narrative:
        "End-to-end web architectures spanning relational databases, distributed type-safe APIs, containerized deploys, and high-contrast interfaces.",
    },
    "03": {
      sector: "GALAXY γ · INTERACTIVE PHYSICS",
      narrative:
        "Playable worlds built in Unity and Godot where frame-time budgets, custom shaders, physics loops, and tactile game feel drive every interaction.",
    },
    "04": {
      sector: "GALAXY δ · AUTONOMOUS HORIZON",
      narrative:
        "Multi-agent LLM pipelines, vector retrieval systems, and deterministic tool workflows that execute complex tasks reliably in production.",
    },
  },
  multiverse: {
    cameraOverview:
      "3D Camera: Wide cluster overview · select any galaxy to fly in",
    cameraLockedPrefix: "3D Camera locked on",
    galaxyFallback: "Galaxy",
    resetCamera: "Reset cluster camera",
    focusedIn3d: "Focused in 3D",
    flyToGalaxy: "Fly to galaxy",
  },
  singularityDeck: {
    ariaLabel:
      "Interactive 3D Black Hole orbit deck. Drag horizontally or vertically to rotate camera angle.",
    badge:
      "13 Stack Relics in Accretion Orbit · Scroll down to swallow",
    orbiting: "Orbiting singularity...",
    dragHint: "Drag anywhere inside frame to orbit 3D black hole",
    presets: {
      default: "Gargantua Tilt",
      equatorial: "Equatorial Rim",
      polar: "High Inclination",
      grazing: "Photon Sphere",
    },
    restoreOrbit: "Restore Orbit",
    pullIntoHorizon: "Pull Into Horizon",
    crossHorizon: "Cross event horizon",
  },
  horizon: {
    noArtifacts:
      "No project artifacts are currently indexed. Visit the full work archive for updates.",
    flagship: "Artifact 01 · Flagship",
    artifactWord: "Artifact",
    previewWord: "preview",
    inspect: "Inspect full case study",
  },
  beyond: {
    fieldChroniclesLabel: "Field Chronicles",
    fieldTitleBefore: "Moments &",
    fieldTitleAccent: "milestones.",
    fieldParagraph:
      "Speaking engagements, developer workshops, and field sessions across software architecture and autonomous AI engineering.",
    openFullGallery: "Open full gallery",
    fullGallery: "Full gallery",
    previousChronicleAria: "Previous chronicle",
    nextChronicleAria: "Next chronicle",
    credentialsLabel: "Verified Credentials",
    credentialsTitleBefore: "Validated",
    credentialsTitleAccent: "certifications.",
    resumeAria: "Resume credentials scroll",
    pauseAria: "Pause credentials scroll",
    resumeLabel: "Resume",
    pauseLabel: "Pause",
    viewAllCredentials: "View all credentials",
    issuedLabel: "Issued",
    verifyLabel: "Verify",
    pdfLabel: "PDF",
    engineeringDossierLabel: "Engineering Dossier",
    dossierTitle: "Complete Curriculum Vitae in one PDF.",
    dossierParagraph:
      "Full career trajectory, core technical stack, Informatics Engineering degree (GPA 3.83), and shipped systems across web, mobile, games, and autonomous AI.",
    previewPdf: "Preview PDF",
    downloadCv: "Download CV",
    openTransmissionLabel: "Open Transmission",
    ctaTitleBefore: "Ready to launch a new",
    ctaTitleAccent: "universe?",
    ctaParagraph:
      "Available for contract product builds, full-time software or AI engineering roles, and ambitious technical collaborations. Expect a clear reply within 48 hours.",
    sendBrief: "Send a project brief",
    readProfile: "Read full profile",
  },
  about: {
    kicker: "Architect Dossier",
    titleBefore: "Fullstack engineer,",
    titleAccent: "AI & game builder.",
    portraitAlt: "Portrait of Saeful Rohman",
    meta: {
      name: "Name",
      nameValue: "Saeful Rohman",
      focus: "Focus",
      focusValue: "Fullstack, AI & Games",
      based: "Based",
      basedValue: "Indonesia (UTC+7)",
      languages: "Languages",
      languagesValue: "Indonesian, English",
      email: "Email",
    },
    bioP1:
      "I am a fullstack software engineer with broad experience across game development, mobile apps, and AI engineering for autonomous agents. I started building for the web in high school, graduated with an Informatics Engineering degree (GPA 3.83) in 2026, and spend most of my time shipping production web platforms and AI orchestration tools.",
    bioP2: {
      before: "My strongest work sits at the boundary between",
      strong1: "clear interfaces",
      mid: "and",
      strong2: "autonomous backends",
      after: ". When a product feels intuitive, it is usually because the underlying state model, automation, and agent tooling were engineered cleanly.",
    },
    bioP3:
      "Outside client projects, I build Unity and Godot prototypes, dissect interaction details, and experiment with workflow automation.",
    principlesLabel: "Operating Principles",
    philosophy: [
      {
        k: "01",
        t: "Craft is a product feature.",
        d: "Clear hierarchy, responsive feedback, and readable typography build trust from the first interaction.",
      },
      {
        k: "02",
        t: "Agents over static screens.",
        d: "Modern software can plan and act. I build autonomous agent pipelines wired to deterministic tools.",
      },
      {
        k: "03",
        t: "Ship in focused increments.",
        d: "Small, verifiable releases beat bloated rewrites. Velocity is an engineering discipline.",
      },
      {
        k: "04",
        t: "Cross-realm leverage.",
        d: "Web platforms, mobile apps, game loops, and AI systems strengthen each other in unexpected ways.",
      },
    ],
    realmsTitleBefore: "Four Realms",
    realmsTitleAccent: "Stack.",
  },
  contact: {
    kicker: "Open Transmission",
    titleBefore: "Start a",
    titleAccent: "conversation.",
    intro:
      "Share a concise brief covering what you are building, your target timeline, and any links. Expect a direct reply within 48 hours.",
    frequenciesLabel: "Direct Frequencies",
    channels: [
      { k: "Email", v: "work@saefulrohman.dev", href: "mailto:work@saefulrohman.dev" },
      { k: "GitHub", v: "@XenchinRyu7", href: "https://github.com/XenchinRyu7" },
      {
        k: "LinkedIn",
        v: "saeful-rohman",
        href: "https://www.linkedin.com/in/saeful-rohman",
      },
      { k: "Location", v: "Indonesia (UTC+7)", href: "" },
    ],
    availabilityLabel: "Availability",
    availabilityText:
      "Accepting select build partnerships and software or AI engineering roles.",
  },
  contactForm: {
    options: ["Mobile", "Fullstack", "Game", "AI / Agent", "Automation", "Other"],
    errorRequired: "Please fill in your name, reply email, and project brief.",
    errorInvalidEmail: "Please enter a valid email address so I can reply.",
    subjectPrefix: "Project Brief",
    subjectFrom: "from",
    bodyLabels: {
      name: "Name",
      email: "Email",
      company: "Company / Team",
      realm: "Realm",
      budget: "Budget",
      timeline: "Timeline",
      brief: "Brief:",
    },
    sentApiTitle: "Transmission delivered.",
    sentMailtoTitle: "Brief ready to send.",
    sentApiBodyBefore: "Your brief has been routed straight to",
    sentApiBodyAfter: ". Expect a direct reply within 48 hours.",
    sentMailtoBodyBefore: "Your email client was opened prefilled to",
    sentMailtoBodyAfter:
      ". If no desktop mail app opened, send directly via Gmail or copy below:",
    sendViaGmail: "Send via Gmail",
    openMailApp: "Open Mail App",
    copyBrief: "Copy brief",
    copied: "Copied!",
    writeAnother: "Write another brief",
    headerLabel: "Project Brief",
    statusReady: "Ready",
    statusRouting: "Routing...",
    statusCheckFields: "Check fields",
    fields: {
      name: "Name",
      namePlaceholder: "Your full name",
      email: "Your Email",
      emailPlaceholder: "you@domain.com",
      company: "Company or Team",
      companyPlaceholder: "Optional (startup, studio, or organization)",
      budget: "Budget Range",
      budgetPlaceholder: "e.g. $5k - $15k",
      timeline: "Target Timeline",
      timelinePlaceholder: "e.g. Q1 2027",
      brief: "Brief Details",
      briefPlaceholder:
        "Describe what you are building, key goals, and any links.",
    },
    projectRealm: "Project Realm",
    routesDirectly: "Routes directly to",
    submit: "Send project brief",
    routing: "Routing...",
  },
  cv: {
    kicker: "Curriculum Vitae",
    title: "Complete engineering dossier in one PDF.",
    paragraph:
      "Full career trajectory, core technical stack, Informatics Engineering degree (GPA 3.83), and shipped systems across web, mobile, games, and autonomous AI.",
    previewPdf: "Preview PDF",
    downloadCv: "Download CV",
  },
  certificates: {
    kicker: "Credentials Desk",
    titleBefore: "Verified",
    titleAccent: "certifications.",
    intro:
      "Official software engineering certifications, cloud architecture credentials, and verified technical assessments.",
    searchAria: "Search certificates",
    searchPlaceholder: "Search certificates by title or issuer...",
    clear: "Clear",
    noMatch: "No certificates match",
    resetFilter: "Reset filter",
    verifiedLabel: "Verified",
    verify: "Verify",
    pdf: "PDF",
  },
  work: {
    kicker: "Event Horizon Archive",
    titleBefore: "Systems & artifacts",
    titleAccent: "shipped.",
    intro:
      "Production platforms, mobile applications, playable game systems, and autonomous AI agent pipelines pulled from across the multiverse.",
    realmsLabel: "Realms:",
    artifactSingular: "artifact",
    artifactPlural: "artifacts",
    ctaKicker: "Open Transmission",
    ctaTitle: "Have a brief you want engineered?",
    ctaButton: "Send a project brief",
    card: {
      openCaseStudySuffix: "open case study",
      thumbnailPrefix: "Thumbnail of",
      inspect: "Inspect case study",
    },
  },
  workDetail: {
    backToArchive: "Back to archive",
    role: "Role",
    timeline: "Timeline",
    realm: "Realm",
    status: "Status",
    statuses: {
      completed: "Completed",
      inProgress: "In progress",
      planned: "Planned",
      shipped: "Shipped",
    },
    problem: "Problem",
    overview: "Overview",
    approach: "Approach",
    outcome: "Outcome",
    keyFeatures: "Key Features",
    externalLinks: "External Links",
    previous: "Previous",
    next: "Next",
  },
  gallery: {
    kicker: "Field Chronicles",
    titleBefore: "Moments &",
    titleAccent: "milestones.",
    intro:
      "A visual record of developer community workshops, speaking sessions, hackathons, and engineering milestones.",
    searchAria: "Search gallery activities",
    searchPlaceholder: "Search activities, workshops, or dates...",
    clear: "Clear",
    noMatch: "No activities match",
    resetFilter: "Reset filter",
    viewDetails: "View event details",
  },
  galleryViewer: {
    inspectPrefix: "Inspect",
    inspectMid: "image",
    screenshotWord: "showcase screenshot",
    previewSuffix: "image preview",
    closeAria: "Close image preview",
    enlargedSuffix: "enlarged preview",
  },
  galleryDetail: {
    backToChronicles: "Back to chronicles",
    eventLabel: "Event",
    overview: "Overview",
    telemetryTitle: "Event Telemetry",
    dateLabel: "Date",
    recordedLabel: "Recorded",
    contextLabel: "Context",
    communityEvent: "Community Event",
    capturedPhotos: "Captured Photos",
  },
  terminal: {
    dialogAria: "Interactive terminal",
    closeAria: "Close terminal",
    initialLine1: "Singularity Telemetry Shell v3.0",
    initialLine2: "Type 'help' to inspect commands. Press Esc to close.",
    placeholder: "Type help, chapters, about, stats, projects...",
    help: "Available commands:\n  about     : Bio of Saeful Rohman\n  chapters  : Story structure (Void -> Beyond)\n  stats     : Academic details & GPA\n  projects  : Selected shipped artifacts\n  clear     : Clear terminal logs\n  exit      : Close terminal",
    about:
      "Saeful Rohman, Informatics Engineering Graduate.\nFullstack web platforms, mobile apps, game systems, and autonomous AI agent pipelines.",
    chapters:
      "00 The Void -> 01 Genesis -> 02 Multiverse -> 03 Incursion -> 04 Singularity -> 05 Event Horizon -> 06 Beyond",
    stats:
      "Degree: Bachelor of Informatics Engineering\nGPA: 3.83 / 4.00\nLocation: Jakarta, Indonesia (UTC+7)",
    projects:
      "Captured Artifacts:\n  - Autonomous AI Agents & Tool Orchestration\n  - Fullstack Web Platforms\n  - Mobile & Unity/Godot Games\nVisit /work for full case studies.",
    notFound: "Command not found: '{cmd}'. Type 'help' for available commands.",
  },
};

export type Dictionary = typeof en;
