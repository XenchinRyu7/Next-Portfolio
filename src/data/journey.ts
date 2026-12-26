export type JourneyStage = {
  id: string;
  year: string;
  tag: string;
  title: string;
  place: string;
  description: string;
  highlights: string[];
};

export const journey: JourneyStage[] = [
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
];
