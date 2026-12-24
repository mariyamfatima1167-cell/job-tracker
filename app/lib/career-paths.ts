export const skillOptions = [
  "HTML & CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Git",
  "APIs",
  "SQL",
  "Python",
  "Data analysis",
  "Testing",
  "Cloud basics",
  "UX research",
  "Figma",
] as const;

export type CareerSkill = (typeof skillOptions)[number];

export const careerPaths = [
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    summary: "Build accessible, responsive interfaces for the web.",
    skills: ["HTML & CSS", "JavaScript", "React", "Git", "Testing"],
    roadmap: [
      { id: "frontend-web-basics", title: "Strengthen HTML, CSS, and responsive layouts", detail: "Build a small multi-page site that works on mobile and desktop." },
      { id: "frontend-js", title: "Practice modern JavaScript", detail: "Use modules, async requests, and browser APIs in a small project." },
      { id: "frontend-react", title: "Build reusable React interfaces", detail: "Create a form-driven app with clear loading and error states." },
      { id: "frontend-test", title: "Add accessibility and tests", detail: "Check keyboard navigation and cover important user flows." },
      { id: "frontend-portfolio", title: "Publish a portfolio project", detail: "Write a short README explaining the problem and your decisions." },
    ],
  },
  {
    id: "full-stack-developer",
    title: "Full-stack Developer",
    summary: "Build complete products across the interface, APIs, and database.",
    skills: ["HTML & CSS", "JavaScript", "TypeScript", "React", "Next.js", "APIs", "SQL", "Git"],
    roadmap: [
      { id: "fullstack-typescript", title: "Use TypeScript across an app", detail: "Model form data and API responses with shared types." },
      { id: "fullstack-api", title: "Design and connect an API", detail: "Add validation, useful errors, and one authenticated workflow." },
      { id: "fullstack-sql", title: "Model data with SQL", detail: "Create related tables, indexes, and user-scoped access rules." },
      { id: "fullstack-next", title: "Build a complete Next.js feature", detail: "Combine a server-rendered page with a focused interactive component." },
      { id: "fullstack-ship", title: "Document and ship a project", detail: "Include setup instructions and explain the main tradeoffs." },
    ],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    summary: "Turn business questions into clear analysis and useful decisions.",
    skills: ["SQL", "Python", "Data analysis", "Git"],
    roadmap: [
      { id: "analyst-sql", title: "Practice SQL queries", detail: "Use joins, grouping, window functions, and readable CTEs." },
      { id: "analyst-python", title: "Analyze data with Python", detail: "Clean a public dataset and explain how you handled missing values." },
      { id: "analyst-visualize", title: "Create clear charts", detail: "Choose charts that answer a specific question without clutter." },
      { id: "analyst-project", title: "Write an analysis case study", detail: "Show the question, method, findings, and recommended next step." },
    ],
  },
  {
    id: "ux-designer",
    title: "UX Designer",
    summary: "Research user needs and shape intuitive product experiences.",
    skills: ["UX research", "Figma", "HTML & CSS", "Testing"],
    roadmap: [
      { id: "ux-research", title: "Plan a small user research study", detail: "Write neutral interview questions and summarize recurring needs." },
      { id: "ux-flows", title: "Map a user journey and task flow", detail: "Identify friction points and make the key path easy to follow." },
      { id: "ux-prototype", title: "Build and test a Figma prototype", detail: "Test a task with a few people and record what confused them." },
      { id: "ux-case-study", title: "Present a design case study", detail: "Explain the evidence behind your choices and what you would improve." },
    ],
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    summary: "Deploy and operate dependable services in the cloud.",
    skills: ["Cloud basics", "Git", "Python", "APIs", "SQL"],
    roadmap: [
      { id: "cloud-foundations", title: "Learn core cloud concepts", detail: "Practice identity, networking, storage, and least-privilege access." },
      { id: "cloud-automation", title: "Automate a repeatable task", detail: "Write a small Python script and document safe configuration." },
      { id: "cloud-deploy", title: "Deploy a simple service", detail: "Add health checks, logs, and a clear rollback procedure." },
      { id: "cloud-security", title: "Review reliability and security", detail: "Check permissions, backups, and what happens when dependencies fail." },
    ],
  },
] as const;
