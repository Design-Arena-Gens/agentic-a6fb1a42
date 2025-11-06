import { Resume } from "@/lib/types";

export const defaultResume: Resume = {
  header: {
    name: "Alexis Rivera",
    title: "Senior Full-Stack Engineer",
    location: "Austin, TX",
    email: "alexis.rivera@email.com",
    phone: "(555) 123-7789",
    links: [
      "https://www.linkedin.com/in/alexisrivera",
      "https://github.com/arivera",
      "https://alexisrivera.dev",
    ],
  },
  summary:
    "Senior software engineer with 9+ years of experience designing resilient web platforms, leading cross-functional teams, and shipping polished user experiences across consumer and enterprise domains.",
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "JavaScript", "Python", "Go", "SQL", "GraphQL"],
    },
    {
      category: "Frameworks & Tools",
      items: [
        "Next.js",
        "React",
        "Node.js",
        "Express",
        "FastAPI",
        "tRPC",
        "Tailwind CSS",
        "Storybook",
      ],
    },
    {
      category: "Platforms",
      items: ["AWS", "Vercel", "Docker", "Kubernetes", "PostgreSQL", "Redis"],
    },
    {
      category: "Practices",
      items: [
        "System Design",
        "API Design",
        "CI/CD",
        "Observability",
        "Tech Leadership",
        "Mentorship",
      ],
    },
  ],
  experiences: [
    {
      company: "Nimbus Platforms",
      role: "Staff Software Engineer",
      start: "2021",
      end: "Present",
      location: "Remote",
      stack: ["TypeScript", "Next.js", "Node.js", "PostgreSQL", "AWS"],
      achievements: [
        "Led re-architecture of multi-tenant Next.js platform, improving page load by 42% and cutting infrastructure spend 28% through server components and edge caching.",
        "Shipped automated intake pipeline integrating external ATS partners, reducing manual recruiter review time by 56% via ML-driven ranking and semantic search.",
        "Mentored 6 engineers, launched guilds for DX, and instituted observability standards using OpenTelemetry, shrinking mean-time-to-detect incidents by 35%.",
      ],
    },
    {
      company: "Radian Labs",
      role: "Senior Software Engineer",
      start: "2018",
      end: "2021",
      location: "Austin, TX",
      stack: ["React", "Node.js", "GraphQL", "Redis", "Kubernetes"],
      achievements: [
        "Delivered real-time analytics suite with GraphQL federation that synchronized insights across 4 product lines and grew ARR by $4.2M.",
        "Built experimentation platform enabling 50+ concurrent feature flags with automated guardrail metrics and rollout governance.",
        "Partnered with product to redesign onboarding, increasing weekly active users 33% and reducing support tickets by 22%.",
      ],
    },
    {
      company: "Brightline Health",
      role: "Software Engineer",
      start: "2015",
      end: "2018",
      location: "Dallas, TX",
      stack: ["Python", "Django", "React", "PostgreSQL", "AWS"],
      achievements: [
        "Implemented HIPAA-compliant patient intake workflow with automated eligibility checks and e-signature, decreasing dropout by 31%.",
        "Built data quality monitoring pipelines with Airflow and Great Expectations, reducing billing errors 47%.",
        "Introduced React component library and Storybook, cutting UI development time 40% across squads.",
      ],
    },
  ],
  projects: [
    {
      name: "Atlas Hiring Co-Pilot",
      description:
        "End-to-end intelligent assistant that triages inbound applicants, scores resumes, and recommends outreach sequencing.",
      highlights: [
        "Trained retrieval-augmented candidate search using Pinecone and OpenAI embeddings to surface 94% of qualified talent in under 1 second.",
        "Automated recruiter workflows with serverless orchestrations that triggered custom nurture campaigns and Slack nudges.",
      ],
      stack: ["Next.js", "tRPC", "OpenAI", "Pinecone", "PostgreSQL"],
      link: "https://github.com/arivera/atlas-copilot",
    },
    {
      name: "Pulse Product Observability",
      description:
        "Unified telemetry and alerting layer surfacing UX regressions before they hit production.",
      highlights: [
        "Integrated OpenTelemetry traces, metrics, and session replays into federated data model used by 12 squads daily.",
        "Created anomaly detection workflows with AWS Lambda and SNS, shrinking MTTR by 48%.",
      ],
      stack: ["TypeScript", "Next.js", "OpenTelemetry", "AWS", "Grafana"],
    },
    {
      name: "Civic Connect",
      description:
        "Mobile-first platform connecting residents with local civic programs and volunteering opportunities.",
      highlights: [
        "Built offline-first PWA experience with service workers, boosting returning volunteers by 2.1x.",
        "Launched analytics dashboards visualizing impact metrics for city partners using D3.js and Superset.",
      ],
      stack: ["React", "Node.js", "PostgreSQL", "Superset", "D3.js"],
    },
  ],
  education: [
    {
      school: "University of Texas at Austin",
      credential: "B.S. in Computer Science",
      graduation: "2015",
      location: "Austin, TX",
      highlights: ["Concentration in Human-Computer Interaction", "Dean's List"],
    },
  ],
  certifications: ["AWS Certified Solutions Architect – Associate", "CSPO"],
};

