export const data = {
  name: "Michael Martinez",
  title: "Software Engineer",
  location: "Los Angeles, CA",
  email: "michaelmartinez9009@gmail.com",
  linkedin: "https://linkedin.com/in/michael-martinez-cs",
  github: "https://github.com/michael9009m",

  // Shown in the status pill at the top of the hero
  current: { role: "Software Engineer", company: "PennyMac" },

  // Rotating phrases in the hero: "I build ___"
  roles: [
    "cloud infrastructure",
    "internal platforms",
    "AI-powered tools",
    "full stack products",
  ],

  tagline:
    "Full stack engineer working across cloud infrastructure, platform tooling, and AI. I see software as a puzzle, and I love the moment the pieces click.",

  about: [
    "I'm a Software Engineer at PennyMac, working across cloud infrastructure, application development, and AI.",
    "I've always approached software like a puzzle: find the edges, figure out how the pieces fit, and keep going until the whole picture comes together. That mindset has taken me from shaving cold starts off AWS Lambda at Cisco to building the internal platforms and AI tools other engineers rely on every day.",
    "Solving the problem is only half the job. The other half is explaining it clearly, and I enjoy doing that for engineers and non-technical teams alike.",
  ],

  stats: [
    { value: 24, suffix: "%", label: "Lambda cold-start reduction at Cisco" },
    { value: 28, suffix: "%", label: "Less manual clinical reporting at NeuroLeap" },
    { value: 284, suffix: "K", label: "Transactions modeled for fraud detection" },
    { value: 12, suffix: "%", label: "Faster customer-facing service calls" },
  ],

  certifications: ["AWS Certified Cloud Practitioner"],

  experience: [
    {
      company: "PennyMac",
      role: "Software Engineer",
      team: "Technology Rotational Engineering Program",
      location: "Westlake Village, CA",
      dates: "06/2026 – Present",
      current: true,
      tags: ["GitLab CI/CD", "AWS", "React", "Slack API", "LLMs", "New Relic"],
      bullets: [
        "Partnered with engineering leadership to design and roll out a new CI/CD pipeline standard in GitLab, now used across the company.",
        "Lead development on internal Release Manager and Incident Manager apps that coordinate production releases and company-wide incidents.",
        "Built an AI-powered Slack bot that triages security tickets and opens draft merge requests for simple fixes, routing anything risky back to the owning team for review.",
        "Built the ServiceNow live-agent handoff and New Relic observability for an internal knowledge assistant available to every employee.",
      ],
    },
    {
      company: "Cisco Systems Inc.",
      role: "Software Engineer Intern",
      location: "San Jose, CA",
      dates: "05/2024 – 09/2024",
      tags: ["AWS Lambda", "CloudWatch", "X-Ray", "Node.js"],
      bullets: [
        "Architected an AWS Lambda function from scratch for Cisco's Customer Experience team, analyzing 36 sequential service calls and restructuring parallelizable operations to maximize efficiency.",
        "Used AWS CloudWatch and X-Ray to identify latency bottlenecks across calls executed thousands of times daily by Cisco customers, driving optimizations that delivered a 12% efficiency improvement directly impacting customer experience.",
        "Reduced cold start times by 24% by restructuring dependency loading to initialize heavy libraries only in functions that required them, lowering per-invocation overhead across the pipeline.",
      ],
    },
    {
      company: "NeuroLeap",
      role: "Software Engineer Intern",
      location: "San Jose, CA",
      dates: "03/2023 – 09/2023",
      tags: ["React", "REST APIs"],
      bullets: [
        "Delivered a React dashboard integrated with a custom REST API that reduced manual clinical reporting time by 28%, built from requirements gathered directly with clinical and technical stakeholders.",
        "Translated engineering tradeoffs into clear business outcomes during stakeholder presentations, incorporating feedback iteratively to refine the final product before delivery.",
      ],
    },
    {
      company: "IBM",
      role: "Software Engineer Intern",
      location: "San Jose, CA",
      dates: "06/2022 – 08/2022",
      tags: ["REST APIs", "SQL"],
      bullets: [
        "Implemented new REST endpoints and supporting database logic to enable internal workflows across 4 teams, translating cross-functional requirements into production-ready backend features.",
        "Presented implementation decisions and data handling standards to 5 senior engineers, maintaining alignment on solution design throughout the development lifecycle.",
      ],
    },
  ],

  projects: [
    {
      name: "Credit Card Fraud Detection",
      featured: true,
      tech: ["Python", "XGBoost", "Scikit-learn", "TensorFlow", "AWS Lambda", "API Gateway"],
      description:
        "Built a fraud detection ML pipeline on 284,807 transactions, benchmarking models across imbalanced and balanced distributions, then deployed the winner as a real-time inference API with a live interactive demo.",
      bullets: [
        "Applied SMOTE oversampling, threshold tuning, and stratified k-fold cross-validation to address 0.172% class imbalance without data leakage.",
        "Benchmarked Logistic Regression, Random Forest, Gradient Boosting, SVM, Neural Network, and XGBoost models across real-world and balanced distributions to identify the strongest performer.",
        "Deployed the model to AWS Lambda behind API Gateway, keeping the package under Lambda's size limits, and built a web demo that scores transactions in real time.",
      ],
      live: "https://michael9009m.github.io/CreditCardFraud_MachineLearning/",
      github: "https://github.com/michael9009m",
    },
    {
      name: "AWS Serverless Stock Data Pipeline",
      tech: ["Python", "AWS Lambda", "Terraform", "EventBridge", "S3"],
      description:
        "Architected an event-driven serverless pipeline tracking daily top-moving stocks across a 6-ticker watchlist using modular Terraform IaC, displayed on a public color-coded S3 static website.",
      bullets: [
        "Separated ingestion and retrieval logic across two Lambda functions: an EventBridge scheduled trigger for daily data collection and an API Gateway REST endpoint for frontend consumption.",
        "Secured API credentials via AWS Secrets Manager at runtime with least-privilege IAM roles.",
      ],
      live: null,
      github: "https://github.com/michael9009m",
    },
    {
      name: "Smart Foods AI Nutritionist",
      tech: ["Python", "PostgreSQL", "OpenAI API", "FastAPI"],
      description:
        "Team lead for a senior capstone project, managing backend development for an AI-powered nutrition app that shipped a production MVP to 22 testers processing 200+ meal logs at ~2s average response times.",
      bullets: [
        "Integrated OpenAI API with structured prompt engineering and JSON schema validation to power AI-driven nutritional analysis, handling edge cases such as ambiguous food descriptions.",
        "Led backend development for meal logging, authentication, and PostgreSQL data persistence, supporting cloud-synced user nutrition histories.",
      ],
      live: null,
      github: "https://github.com/michael9009m",
    },
    {
      name: "Prometheus: AI Fitness Trainer",
      tech: ["Python", "OpenAI API", "FastAPI", "PostgreSQL"],
      description:
        "Led a team as part of a junior capstone to build a personalized AI fitness trainer powered by the OpenAI API, generating custom workout plans and tracking user progress over time.",
      bullets: [
        "Integrated OpenAI API with structured prompt engineering to generate personalized workout and recovery plans based on user goals, fitness level, and history.",
        "Led team coordination, sprint planning, and end-to-end delivery from scoping through deployment.",
      ],
      live: null,
      github: "https://github.com/michael9009m",
    },
    {
      name: "Titanic Survival Predictor",
      tech: ["Python", "Scikit-learn", "Pandas"],
      description:
        "Trained a binary classification model on Titanic passenger data, engineering features such as family size and title extraction and building a full preprocessing pipeline for missing values and categorical encoding.",
      bullets: [
        "Achieved 92% test accuracy validated through cross-validation, precision/recall analysis, and confusion matrix evaluation to ensure generalization beyond surface-level accuracy.",
        "Presented findings and model methodology directly to the CEO of Bourns Inc., communicating technical results and business implications to a non-technical executive audience.",
      ],
      live: null,
      github: "https://github.com/michael9009m",
    },
  ],

  skills: [
    { category: "Languages", items: ["Python", "JavaScript", "Java", "C++", "SQL"] },
    { category: "Frontend & Backend", items: ["React", "Node.js", "FastAPI", "REST APIs", "PostgreSQL", "Tailwind CSS"] },
    { category: "Cloud & DevOps", items: ["AWS Lambda", "API Gateway", "EventBridge", "S3", "DynamoDB", "Secrets Manager", "Terraform", "GitLab CI/CD", "New Relic"] },
    { category: "AI & Data", items: ["OpenAI API", "LLM Tooling", "Scikit-learn", "XGBoost", "PyTorch", "TensorFlow", "Pandas"] },
  ],

  education: {
    school: "California Baptist University",
    degree: "B.S. Computer Science",
    location: "Riverside, CA",
    dates: "09/2021 – 12/2025",
    note: "Dean's Merit Scholarship Recipient (4 years)",
  },
};
