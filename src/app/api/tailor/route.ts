import { NextResponse } from "next/server";
import { defaultResume } from "@/data/defaultResume";
import { buildJobAnalysis, fetchJobDescription } from "@/lib/job/extract";
import { tailorResume } from "@/lib/resume/tailor";
import type { Resume } from "@/lib/types";

type TailorRequestBody = {
  jobUrl?: string;
  jobText?: string;
  resume?: Resume;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TailorRequestBody;
    const baseResume = body.resume ?? defaultResume;
    let jobDescription = body.jobText?.trim() ?? "";
    let jobTitle = "";

    if (!jobDescription && body.jobUrl) {
      const fetched = await fetchJobDescription(body.jobUrl);
      jobDescription = fetched.description;
      jobTitle = fetched.title;
    }

    if (!jobDescription) {
      return NextResponse.json(
        { error: "Unable to obtain job description. Provide jobUrl or jobText." },
        { status: 400 }
      );
    }

    const analysis = buildJobAnalysis(jobTitle, jobDescription, baseResume, body.jobUrl);
    const tailored = await tailorResume(baseResume, analysis);

    return NextResponse.json({
      tailoredResume: tailored.resume,
      jobAnalysis: analysis,
      changeSummary: tailored.changeSummary,
      docx: tailored.docxBuffer.toString("base64"),
      pdf: tailored.pdfBuffer.toString("base64"),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unexpected error tailoring resume.",
      },
      { status: 500 }
    );
  }
}

