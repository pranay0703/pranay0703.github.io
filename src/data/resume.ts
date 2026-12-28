export type ResumeEducationEntry = {
  institution: string;
  location: string;
  degree: string;
  dates: string;
};

export type ResumeSkillCategory = {
  category: string;
  details: string;
};

export type ResumeExperienceEntry = {
  organization: string;
  location: string;
  role: string;
  employmentType: string;
  dates: string;
  bullets: string[];
};

export type ResumePublicationEntry = {
  title: string;
  venue: string;
  year: string;
  href: string;
};

export const resumeEducation: ResumeEducationEntry[] = [
  {
    institution: "University of Maryland, College Park",
    location: "College Park, MD",
    degree: "Master of Science in Data Science, GPA: 3.90/4.0",
    dates: "Aug 2024 – Dec 2026",
  },
  {
    institution: "PES University",
    location: "Bengaluru, India",
    degree: "Bachelor of Science in Computer Science, GPA: 7.67/10",
    dates: "Feb 2020 – May 2024",
  },
];

export const resumeTechnicalSkills: ResumeSkillCategory[] = [
  {
    category: "Data Engineering and ETL",
    details: "AWS Glue, dbt, Airflow, Prefect, ELT, event-time processing, watermarking",
  },
  {
    category: "Analytics and QC",
    details: "dimensional modeling, data quality checks, cohort analysis, root-cause analysis, statistical validation",
  },
  {
    category: "SQL and Databases",
    details:
      "SQL (CTEs, joins, window functions), PostgreSQL, Snowflake, Databricks Delta Lake, data lake architecture",
  },
  {
    category: "BI and Visualization",
    details: "Power BI, Tableau, Metabase, Grafana, dashboard KPI design, self-service reporting",
  },
  {
    category: "Python and Automation",
    details: "Python, pandas, NumPy, scikit-learn, Spark Structured Streaming, Git, Docker",
  },
];

export const resumeExperience: ResumeExperienceEntry[] = [
  {
    organization: "University of Maryland",
    location: "College Park, MD",
    role: "Program Development Analyst (Data and Operations)",
    employmentType: "Part-Time",
    dates: "Jun 2025 – Present",
    bullets: [
      "I clean operations records in Python and use SQL to catch duplicate rows and mismatches between source files and reports.",
      "I built Power BI dashboards for completion rates, compliance and throughput.",
    ],
  },
];

export const resumeProjects = [
  {
    title: "Predicting shipment delays",
    summary: "I matched late sensor readings to the right shipments and checked that training and live predictions used the same inputs.",
    stack: "AWS Glue · Delta Lake · Airflow",
  },
  {
    title: "Measuring feature adoption",
    summary: "I compared customers with similar usage histories and checked whether the trend changed after a feature shipped.",
    stack: "Snowflake · dbt · Tableau",
  },
  {
    title: "TraceMind",
    summary: "I replayed simulated outages in windows of 1,000 events to see which logs, traces and metrics helped explain each incident.",
    stack: "Python · DuckDB · OpenTelemetry",
  },
];

export const resumePublications: ResumePublicationEntry[] = [
  {
    title: "Exploring LLMs as a Means for Conducting Bias-Free Technical Interviews",
    venue: "IEEE ISML",
    year: "2024",
    href: "https://ieeexplore.ieee.org/abstract/document/11007345",
  },
];

export const hackathon = {
  title: "The Paradox",
  award: "Big Think × World Labs hackathon winner",
  summary: "A 3D browser puzzle in which distance changes the passage of time. Built with TypeScript and Three.js.",
};
