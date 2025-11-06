export type ResumeSkillCategory = {
  category: string;
  items: string[];
};

export type ResumeExperience = {
  company: string;
  role: string;
  start: string;
  end: string;
  location?: string;
  achievements: string[];
  stack: string[];
};

export type ResumeProject = {
  name: string;
  description: string;
  highlights: string[];
  stack: string[];
  link?: string;
};

export type ResumeEducation = {
  school: string;
  credential: string;
  graduation: string;
  location?: string;
  highlights?: string[];
};

export type Resume = {
  header: {
    name: string;
    title: string;
    location?: string;
    email?: string;
    phone?: string;
    links?: string[];
  };
  summary: string;
  skills: ResumeSkillCategory[];
  experiences: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
  certifications?: string[];
};

export type JobAnalysis = {
  jobTitle: string;
  sourceUrl?: string;
  description: string;
  keywords: string[];
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  readingTimeMinutes: number;
};

export type TailoredResumeResponse = {
  tailoredResume: Resume;
  jobAnalysis: JobAnalysis;
  changeSummary: string[];
  docx: string;
  pdf: string;
};

