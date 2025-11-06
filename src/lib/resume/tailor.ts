import { Packer, Document, Paragraph, TextRun, HeadingLevel } from "docx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import type {
  JobAnalysis,
  Resume,
  ResumeExperience,
  ResumeProject,
  ResumeSkillCategory,
} from "@/lib/types";

const MAX_SKILLS_PER_CATEGORY = 6;
const MAX_PROJECTS = 2;
const MIN_ACHIEVEMENTS = 2;

type TailorResult = {
  resume: Resume;
  changeSummary: string[];
  docxBuffer: Buffer;
  pdfBuffer: Buffer;
};

const bullet = (text: string): Paragraph =>
  new Paragraph({
    text,
    bullet: {
      level: 0,
    },
    spacing: { before: 60, after: 60 },
  });

function scoreItem(text: string, analysis: JobAnalysis): number {
  const lower = text.toLowerCase();
  let score = 0;
  for (const keyword of analysis.keywords) {
    if (lower.includes(keyword)) {
      score += 3;
    }
  }
  for (const skill of analysis.mustHaveSkills) {
    if (lower.includes(skill)) {
      score += 5;
    }
  }
  for (const skill of analysis.niceToHaveSkills) {
    if (lower.includes(skill)) {
      score += 1;
    }
  }
  return score;
}

function trimSkills(
  categories: ResumeSkillCategory[],
  analysis: JobAnalysis
): ResumeSkillCategory[] {
  const keywordSet = new Set(
    analysis.keywords
      .concat(analysis.mustHaveSkills)
      .concat(analysis.niceToHaveSkills)
      .map((item) => item.toLowerCase())
  );

  return categories
    .map((category) => {
      const filtered = category.items
        .filter((item) => keywordSet.has(item.toLowerCase()))
        .slice(0, MAX_SKILLS_PER_CATEGORY);
      return { ...category, items: filtered };
    })
    .filter((category) => category.items.length > 0);
}

function tailorExperiences(
  experiences: ResumeExperience[],
  analysis: JobAnalysis
): ResumeExperience[] {
  const scored = experiences
    .map((exp) => {
      const scoredAchievements = exp.achievements
        .map((achievement) => ({
          text: achievement,
          score: scoreItem(achievement, analysis),
        }))
        .sort((a, b) => b.score - a.score);

      const positive = scoredAchievements.filter((item) => item.score > 0);
      const selected =
        positive.length > 0
          ? positive.slice(
              0,
              Math.max(MIN_ACHIEVEMENTS, Math.min(3, exp.achievements.length))
            )
          : scoredAchievements.slice(0, MIN_ACHIEVEMENTS);

      const totalScore =
        scoreItem(exp.role, analysis) +
        scoreItem(exp.company, analysis) +
        selected.reduce((acc, item) => acc + item.score, 0) +
        exp.stack.reduce((acc, stackItem) => {
          return acc + scoreItem(stackItem, analysis);
        }, 0);

      return {
        exp,
        score: totalScore,
        achievements: selected.map((item) => item.text),
      };
    })
    .sort((a, b) => b.score - a.score);

  const tailored = scored.map((item) => ({
    ...item.exp,
    achievements: item.achievements,
  }));

  return tailored.slice(
    0,
    Math.max(1, Math.min(experiences.length, tailored.length))
  );
}

function tailorProjects(
  projects: ResumeProject[],
  analysis: JobAnalysis
): ResumeProject[] {
  const scored = projects
    .map((project) => {
      const highlights = project.highlights
        .map((highlight) => ({
          text: highlight,
          score: scoreItem(highlight, analysis),
        }))
        .sort((a, b) => b.score - a.score);

      const positive = highlights.filter((item) => item.score > 0);
      const selected = positive.length > 0 ? positive : highlights.slice(0, 1);

      const totalScore =
        scoreItem(project.description, analysis) +
        selected.reduce((acc, item) => acc + item.score, 0) +
        project.stack.reduce(
          (acc, stackItem) => acc + scoreItem(stackItem, analysis),
          0
        );

      return {
        project,
        score: totalScore,
        highlights: selected.slice(0, 2).map((item) => item.text),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_PROJECTS)
    .map((item) => ({
      ...item.project,
      highlights: item.highlights,
    }));

  return scored;
}

function buildSummary(resume: Resume, analysis: JobAnalysis): string {
  const keywords = analysis.mustHaveSkills.slice(0, 3);
  const niceSkills = analysis.niceToHaveSkills.slice(0, 2);
  const highlights = keywords.concat(niceSkills);
  const focus = highlights.length
    ? `${highlights.join(", ")}`
    : `modern full-stack delivery`;

  return `Senior engineer with track record in ${focus} ready to accelerate ${analysis.jobTitle} initiatives while leveraging ${resume.header.title.toLowerCase()} experience.`;
}

function describeChanges(
  original: Resume,
  tailored: Resume,
  analysis: JobAnalysis
): string[] {
  const changes: string[] = [];
  if (original.summary !== tailored.summary) {
    const spotlight = analysis.mustHaveSkills.slice(0, 3);
    const spotlightText = spotlight.length
      ? spotlight.join(", ")
      : "core strengths aligned to the posting";
    changes.push(
      `Summary now references ${analysis.jobTitle} role and foregrounds ${spotlightText}.`
    );
  }

  const originalSkillCount = original.skills.reduce(
    (acc, cat) => acc + cat.items.length,
    0
  );
  const tailoredSkillCount = tailored.skills.reduce(
    (acc, cat) => acc + cat.items.length,
    0
  );

  if (tailoredSkillCount !== originalSkillCount) {
    changes.push(
      `Skills trimmed to ${tailoredSkillCount} focused keywords aligned with the job description.`
    );
  }

  const experienceDelta = tailored.experiences
    .map((exp) => `${exp.role} @ ${exp.company}`)
    .join("; ");

  changes.push(
    `Experience section reordered to spotlight: ${experienceDelta}.`
  );

  const projectNames = tailored.projects.map((proj) => proj.name);
  if (projectNames.length) {
    changes.push(
      `Highlighted projects: ${projectNames.join(
        ", "
      )} with job-specific wins front-loaded.`
    );
  }

  return changes;
}

async function generateDocx(resume: Resume): Promise<Buffer> {
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      text: resume.header.name,
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
    })
  );

  children.push(
    new Paragraph({
      text: [
        resume.header.title,
        resume.header.location,
        resume.header.email,
        resume.header.phone,
        ...(resume.header.links || []),
      ]
        .filter(Boolean)
        .join(" • "),
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      text: "SUMMARY",
      heading: HeadingLevel.HEADING_2,
      spacing: { after: 80, before: 120 },
    })
  );
  children.push(new Paragraph(resume.summary));

  if (resume.skills.length) {
    children.push(
      new Paragraph({
        text: "CORE SKILLS",
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 80, before: 120 },
      })
    );
    resume.skills.forEach((category) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${category.category}: `,
              bold: true,
            }),
            new TextRun(category.items.join(", ")),
          ],
          spacing: { after: 60 },
        })
      );
    });
  }

  if (resume.experiences.length) {
    children.push(
      new Paragraph({
        text: "EXPERIENCE",
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 80, before: 120 },
      })
    );
    resume.experiences.forEach((experience) => {
      children.push(
        new Paragraph({
          text: `${experience.role} • ${experience.company} (${experience.start} – ${experience.end})`,
          spacing: { after: 40, before: 80 },
        })
      );
      experience.achievements.forEach((achievement) => {
        children.push(bullet(achievement));
      });
    });
  }

  if (resume.projects.length) {
    children.push(
      new Paragraph({
        text: "PROJECTS",
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 80, before: 120 },
      })
    );
    resume.projects.forEach((project) => {
      children.push(
        new Paragraph({
          text: `${project.name}${project.link ? ` • ${project.link}` : ""}`,
          spacing: { after: 40, before: 60 },
        })
      );
      children.push(new Paragraph(project.description));
      project.highlights.forEach((highlight) => children.push(bullet(highlight)));
    });
  }

  if (resume.education.length) {
    children.push(
      new Paragraph({
        text: "EDUCATION",
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 80, before: 120 },
      })
    );
    resume.education.forEach((education) => {
      children.push(
        new Paragraph({
          text: `${education.school} • ${education.credential} (${education.graduation})`,
          spacing: { after: 60 },
        })
      );
      education.highlights?.forEach((highlight) => children.push(bullet(highlight)));
    });
  }

  if (resume.certifications?.length) {
    children.push(
      new Paragraph({
        text: "CERTIFICATIONS",
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 80, before: 120 },
      })
    );
    resume.certifications.forEach((certification) =>
      children.push(new Paragraph(certification))
    );
  }

  const doc = new Document({
    creator: resume.header.name,
    description: `Tailored resume for ${resume.header.name}`,
    title: `${resume.header.name} Resume`,
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

async function generatePdf(resume: Resume): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pageMargin = 50;

  let page = pdfDoc.addPage();
  let { width, height } = page.getSize();
  let cursorY = height - pageMargin;
  const fontSize = 11;
  const lineHeight = fontSize + 5;
  const maxWidth = width - pageMargin * 2;

  const ensureSpace = (lines = 1) => {
    if (cursorY - lineHeight * lines < pageMargin) {
      page = pdfDoc.addPage();
      ({ width, height } = page.getSize());
      cursorY = height - pageMargin;
    }
  };

  const drawText = (text: string, options?: { bold?: boolean; size?: number }) => {
    const size = options?.size ?? fontSize;
    const isBold = options?.bold ?? false;
    const activeFont = isBold ? boldFont : regularFont;
    const words = text.split(" ");
    let line = "";
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      const testWidth = activeFont.widthOfTextAtSize(testLine, size);
      if (testWidth > maxWidth) {
        ensureSpace();
        page.drawText(line, {
          x: pageMargin,
          y: cursorY,
          size,
          font: activeFont,
        });
        cursorY -= lineHeight;
        line = word;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ensureSpace();
      page.drawText(line, {
        x: pageMargin,
        y: cursorY,
        size,
        font: activeFont,
      });
      cursorY -= lineHeight;
    }
  };

  const drawHeading = (text: string) => {
    cursorY -= 10;
    drawText(text, { bold: true, size: fontSize + 1 });
  };

  // Header
  drawText(resume.header.name, { bold: true, size: fontSize + 5 });
  drawText(resume.header.title);
  drawText(
    [
      resume.header.location,
      resume.header.email,
      resume.header.phone,
      ...(resume.header.links || []),
    ]
      .filter(Boolean)
      .join(" • ")
  );
  cursorY -= 6;

  drawHeading("SUMMARY");
  drawText(resume.summary);

  if (resume.skills.length) {
    drawHeading("CORE SKILLS");
    resume.skills.forEach((category) => {
      drawText(`${category.category}: ${category.items.join(", ")}`);
    });
  }

  if (resume.experiences.length) {
    drawHeading("EXPERIENCE");
    resume.experiences.forEach((experience) => {
      drawText(
        `${experience.role} • ${experience.company} (${experience.start} – ${experience.end})`,
        { bold: true }
      );
      experience.achievements.forEach((achievement) => {
        drawText(`• ${achievement}`);
      });
    });
  }

  if (resume.projects.length) {
    drawHeading("PROJECTS");
    resume.projects.forEach((project) => {
      drawText(`${project.name}${project.link ? ` • ${project.link}` : ""}`, {
        bold: true,
      });
      drawText(project.description);
      project.highlights.forEach((highlight) => {
        drawText(`• ${highlight}`);
      });
    });
  }

  if (resume.education.length) {
    drawHeading("EDUCATION");
    resume.education.forEach((education) => {
      drawText(
        `${education.school} • ${education.credential} (${education.graduation})`
      );
      education.highlights?.forEach((highlight) => drawText(`• ${highlight}`));
    });
  }

  if (resume.certifications?.length) {
    drawHeading("CERTIFICATIONS");
    resume.certifications.forEach((cert) => drawText(`• ${cert}`));
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

export async function tailorResume(
  originalResume: Resume,
  analysis: JobAnalysis
): Promise<TailorResult> {
  let trimmedSkills = trimSkills(originalResume.skills, analysis);
  if (trimmedSkills.length === 0) {
    trimmedSkills = originalResume.skills.map((category) => ({
      ...category,
      items: category.items.slice(0, MAX_SKILLS_PER_CATEGORY),
    }));
  }

  const tailored: Resume = {
    ...originalResume,
    summary: buildSummary(originalResume, analysis),
    skills: trimmedSkills,
    experiences: tailorExperiences(originalResume.experiences, analysis),
    projects: tailorProjects(originalResume.projects, analysis),
  };

  const changeSummary = describeChanges(originalResume, tailored, analysis);
  const docxBuffer = await generateDocx(tailored);
  const pdfBuffer = await generatePdf(tailored);

  return {
    resume: tailored,
    changeSummary,
    docxBuffer,
    pdfBuffer,
  };
}
