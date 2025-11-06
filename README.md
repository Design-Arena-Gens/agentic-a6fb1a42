## WhatsApp JD Resume Tailor

Paste any job link you received via WhatsApp, keep your baseline resume JSON honest, and receive an ATS-ready DOCX + PDF tailored to that specific posting. The app fetches the job description, extracts relevant keywords, trims your resume to the truth you provide, and calls out exactly which sections were refocused.

### Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` and:
- Paste the job link (or fallback to raw JD text if the site blocks scraping).
- Review/edit your resume JSON so it only contains skills and achievements you can verify.
- Tailor the resume to generate downloadable DOCX and PDF files alongside a change summary.

### JSON Resume Shape

The editor expects fields for `header`, `summary`, `skills`, `experiences`, `projects`, `education`, and optional `certifications`. Each experience/project highlight should already include truthful context—the tailoring step only filters and reorders.

### Implementation Notes

- Job descriptions are parsed with `@mozilla/readability` + `jsdom` to strip noise and extract keywords.
- Resume tailoring keeps original formatting while emphasizing skills, experiences, and projects that overlap the JD.
- DOCX output is generated via the `docx` library; PDF export uses `pdf-lib`.

### Production Build

```bash
npm run build
npm start
```

Ready for Vercel deployment (`npm run build` followed by `vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-a6fb1a42`).

