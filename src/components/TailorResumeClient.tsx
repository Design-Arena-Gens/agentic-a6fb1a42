"use client";

import { useCallback, useMemo, useState } from "react";
import { defaultResume } from "@/data/defaultResume";
import type { TailoredResumeResponse, Resume } from "@/lib/types";

type TailorState = {
  loading: boolean;
  error?: string;
  result?: TailoredResumeResponse;
};

function downloadFile(base64: string, filename: string, type: string) {
  const link = document.createElement("a");
  link.href = `data:${type};base64,${base64}`;
  link.download = filename;
  link.click();
}

const DEFAULT_RESUME_JSON = JSON.stringify(defaultResume, null, 2);

export function TailorResumeClient() {
  const [jobUrl, setJobUrl] = useState("");
  const [jobText, setJobText] = useState("");
  const [resumeJson, setResumeJson] = useState(DEFAULT_RESUME_JSON);
  const [resumeError, setResumeError] = useState<string>();
  const [state, setState] = useState<TailorState>({ loading: false });

  const parsedResume = useMemo<Resume | undefined>(() => {
    try {
      const parsed = JSON.parse(resumeJson) as Resume;
      setResumeError(undefined);
      return parsed;
    } catch (err) {
      setResumeError(
        err instanceof Error ? err.message : "Unable to parse resume JSON."
      );
      return undefined;
    }
  }, [resumeJson]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!parsedResume) return;
      setState({ loading: true });
      try {
        const response = await fetch("/api/tailor", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            jobUrl: jobUrl || undefined,
            jobText: jobText || undefined,
            resume: parsedResume,
          }),
        });

        if (!response.ok) {
          const errorBody = await response.json();
          throw new Error(errorBody.error ?? "Unable to tailor resume.");
        }

        const result = (await response.json()) as TailoredResumeResponse;
        setState({ loading: false, result });
      } catch (error) {
        setState({
          loading: false,
          error: error instanceof Error ? error.message : "Unexpected error",
        });
      }
    },
    [jobUrl, jobText, parsedResume]
  );

  const handleReset = () => {
    setJobUrl("");
    setJobText("");
    setResumeJson(DEFAULT_RESUME_JSON);
    setState({ loading: false });
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-10">
      <section className="rounded-xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur">
        <div className="mb-6 space-y-2">
          <h1 className="text-3xl font-semibold">WhatsApp JD to Tailored Resume</h1>
          <p className="text-sm text-slate-600">
            Paste the job link or description from WhatsApp, keep your resume JSON
            truthful, and let the agent produce ATS-ready DOCX/PDF packages.
          </p>
        </div>

        <form className="grid gap-6" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <label htmlFor="jobUrl" className="text-sm font-medium text-slate-700">
              Job URL
            </label>
            <input
              id="jobUrl"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="https://company.com/careers/senior-engineer"
              value={jobUrl}
              onChange={(event) => setJobUrl(event.target.value)}
            />
            <p className="text-xs text-slate-500">
              If the job board blocks scraping, paste the description below as fallback.
            </p>
          </div>

          <div className="grid gap-2">
            <label htmlFor="jobText" className="text-sm font-medium text-slate-700">
              Job Description (optional fallback)
            </label>
            <textarea
              id="jobText"
              className="min-h-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="Paste the job description if the URL can't be fetched automatically."
              value={jobText}
              onChange={(event) => setJobText(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="resumeJson"
              className="text-sm font-medium text-slate-700"
            >
              Base Resume JSON
            </label>
            <textarea
              id="resumeJson"
              className="min-h-[280px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs shadow-inner focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              value={resumeJson}
              onChange={(event) => setResumeJson(event.target.value)}
            />
            <p className="text-xs text-slate-500">
              Keep only experience you can defend. The tailoring agent will never invent
              new information.
            </p>
            {resumeError && (
              <p className="text-xs font-medium text-rose-600">
                Resume JSON invalid: {resumeError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-indigo-300"
              disabled={state.loading || !parsedResume}
            >
              {state.loading ? "Tailoring..." : "Tailor Resume"}
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              onClick={handleReset}
            >
              Reset
            </button>
            {state.error && (
              <span className="text-sm font-medium text-rose-600">{state.error}</span>
            )}
          </div>
        </form>
      </section>

      {state.result && (
        <section className="grid gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Tailored for {state.result.jobAnalysis.jobTitle}
                </h2>
                <p className="text-sm text-slate-600">
                  {state.result.jobAnalysis.mustHaveSkills.length
                    ? `Must-have focus: ${state.result.jobAnalysis.mustHaveSkills.join(", ")}`
                    : "No overlapping skills detected; kept baseline strengths."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  onClick={() =>
                    downloadFile(
                      state.result!.docx,
                      "tailored-resume.docx",
                      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    )
                  }
                >
                  Download DOCX
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  onClick={() =>
                    downloadFile(
                      state.result!.pdf,
                      "tailored-resume.pdf",
                      "application/pdf"
                    )
                  }
                >
                  Download PDF
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-700">
              <p className="font-semibold">Change Highlights</p>
              <ul className="ml-4 list-disc space-y-1">
                {state.result.changeSummary.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">Job Keywords</h3>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {state.result.jobAnalysis.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-indigo-50 px-2 py-1 font-medium text-indigo-700"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">Tailored Resume JSON</h3>
              <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
                {JSON.stringify(state.result.tailoredResume, null, 2)}
              </pre>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
