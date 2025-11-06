import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";
import type { JobAnalysis, Resume } from "@/lib/types";

const STOPWORDS = new Set(
  [
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "have",
    "will",
    "your",
    "you",
    "are",
    "our",
    "who",
    "work",
    "team",
    "role",
    "job",
    "responsibilities",
    "requirements",
    "skills",
    "experience",
    "years",
    "must",
    "should",
    "ability",
    "strong",
    "using",
    "about",
    "into",
    "within",
    "more",
    "than",
    "including",
    "such",
    "their",
    "they",
    "them",
    "what",
    "when",
    "where",
    "why",
    "how",
    "per",
    "week",
    "preferred",
    "preferred",
    "preferred",
  ].map((w) => w.toLowerCase())
);

const MAX_KEYWORDS = 25;

const JOB_TITLE_FALLBACK = "Software Engineer";

const HIGH_VALUE_TERMS = [
  "next.js",
  "typescript",
  "react",
  "node",
  "aws",
  "graphql",
  "python",
  "go",
  "leadership",
  "mentorship",
  "ci/cd",
  "system design",
];

export async function fetchJobDescription(url: string): Promise<{
  description: string;
  title: string;
}> {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Unable to fetch job description (${res.status})`);
  }

  const html = await res.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const parsed = reader.parse();

  const description =
    parsed?.textContent?.trim() ||
    dom.window.document.body.textContent?.trim() ||
    "";

  const title =
    parsed?.title?.trim() ||
    dom.window.document.querySelector("title")?.textContent?.trim() ||
    JOB_TITLE_FALLBACK;

  return { description, title };
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+./&\-\s]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

function countFrequencies(tokens: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const token of tokens) {
    const weight = HIGH_VALUE_TERMS.includes(token) ? 2 : 1;
    freq.set(token, (freq.get(token) || 0) + weight);
  }
  return freq;
}

function groupSkillsByStrength(
  resume: Resume,
  keywords: string[],
  jobTokens: string[]
): { must: string[]; nice: string[] } {
  const jobTokenSet = new Set(jobTokens);
  const resumeSkills = new Set(
    resume.skills.flatMap((category) =>
      category.items.map((item) => item.toLowerCase())
    )
  );
  const must = new Set<string>();
  const nice = new Set<string>();

  for (const keyword of keywords) {
    if (!resumeSkills.has(keyword)) continue;
    if (jobTokenSet.has(keyword)) {
      must.add(keyword);
    } else {
      nice.add(keyword);
    }
  }

  return {
    must: Array.from(must),
    nice: Array.from(nice),
  };
}

export function buildJobAnalysis(
  jobTitle: string | undefined,
  description: string,
  resume: Resume,
  sourceUrl?: string
): JobAnalysis {
  const normalizedDesc = description || "";
  const tokens = tokenize(normalizedDesc);
  const freq = countFrequencies(tokens);

  const sortedKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([token]) => token)
    .slice(0, MAX_KEYWORDS);

  const { must, nice } = groupSkillsByStrength(resume, sortedKeywords, tokens);

  const readingTimeMinutes = Math.max(
    1,
    Math.round(normalizedDesc.split(/\s+/).length / 225)
  );

  const cleanedTitle = jobTitle?.trim() || JOB_TITLE_FALLBACK;

  return {
    jobTitle: cleanedTitle,
    sourceUrl,
    description: normalizedDesc,
    keywords: sortedKeywords,
    mustHaveSkills: must,
    niceToHaveSkills: nice,
    readingTimeMinutes,
  };
}

