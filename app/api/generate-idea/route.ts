import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";
import { generateStructuredIdea } from "@/lib/idea-generator";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { TaskDraft } from "@/models/TaskDraft";
import type { TaskDraftInput } from "@/lib/constants";

async function generateWithGemini(params: {
  domain: string;
  mainApp: string;
  supportingApps?: string;
  topic?: string;
  chainType?: string;
  parentTaskLink?: string;
}): Promise<TaskDraftInput | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const prompt = `You are generating a Project Dawn AI-training recording task idea draft.
Follow every Project Dawn rule strictly:
- Domain & Goal: 1-2 concrete sentences saying what will be produced, for whom, and what it achieves.
- Main App: "${params.mainApp || "Cursor"}" (must take up most screen time). Supporting apps: "${params.supportingApps || "None"}".
- Chain: "${params.chainType || "Start of a chain"}"${params.parentTaskLink ? ` (Parent link: ${params.parentTaskLink})` : ""}.
- Never start from a blank file; start from messy/unfinished existing work.
- Expertise 1/2/3: concrete actions requiring years of experience, why it takes years, how a novice would fail and why an expert wouldn't.
- Anticipated judgment calls: numbered list 1., 2., 3. with trade-offs and phase dependencies.
- Workflow 1/2/3/4: sequential Phases, Rising complexity, Constraints and decisions, Changes to your files.
- inputFiles and finalOutputFiles: arrays of { "name": "input 1", "fileType": ".zip", "description": "..." }.

Topic / Scenario: ${params.topic || "Realistic senior-level brownfield debugging and production deployment"}
Domain: ${params.domain || "Software Engineering (Brownfield Repos, CI/CD, Cloud & Infra)"}

Return ONLY valid JSON matching this exact shape (no markdown fences):
{
  "title": "short 4-7 word draft title",
  "domain": "...",
  "goal": "...",
  "mainApp": "...",
  "supportingApps": "...",
  "suggestApp": "",
  "appRelevance": "...",
  "chainType": "Start of a chain" or "Continue a chain",
  "parentTaskLink": "...",
  "startingInput": "...",
  "chainVision": "...",
  "expertiseWhat": "...",
  "expertiseWhy": "...",
  "expertiseNovice": "...",
  "anticipatedJudgmentCalls": "1. ...\n2. ...\n3. ...",
  "workflowPhases": "...",
  "workflowComplexity": "...",
  "workflowConstraints": "...",
  "workflowFileChanges": "...",
  "inputFiles": [{"name":"input 1","fileType":".zip","description":"..."}],
  "finalOutputFiles": [{"name":"final output 1","fileType":".zip","description":"..."}]
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText);
    const fallback = generateStructuredIdea(params);
    return {
      ...fallback,
      ...parsed,
      status: "ready",
      inputFiles: Array.isArray(parsed.inputFiles) ? parsed.inputFiles : fallback.inputFiles,
      finalOutputFiles: Array.isArray(parsed.finalOutputFiles)
        ? parsed.finalOutputFiles
        : fallback.finalOutputFiles,
    };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!(await getSessionEmail())) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const params = {
      domain: String(body?.domain ?? ""),
      mainApp: String(body?.mainApp ?? ""),
      supportingApps: String(body?.supportingApps ?? ""),
      topic: String(body?.topic ?? ""),
      chainType: String(body?.chainType ?? "Start of a chain"),
      parentTaskLink: String(body?.parentTaskLink ?? ""),
    };

    const geminiResult = await generateWithGemini(params);
    const generated = geminiResult ?? generateStructuredIdea(params);
    const source = geminiResult ? "gemini" : "template";

    if (body?.saveToDb && isDatabaseConfigured()) {
      await connectToDatabase();
      const created = await TaskDraft.create(generated);
      return NextResponse.json(
        { idea: created.toObject(), draft: created.toObject(), source },
        { status: 201 }
      );
    }

    return NextResponse.json({ idea: generated, source });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate idea";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
