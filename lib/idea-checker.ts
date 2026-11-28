import type { TaskDraftInput } from "@/lib/constants";

export interface CheckFinding {
  level: "pass" | "warn" | "fail";
  section: string;
  message: string;
}

export function runLocalIdeaPreCheck(draft: TaskDraftInput): {
  passed: boolean;
  report: string;
  findings: CheckFinding[];
} {
  const findings: CheckFinding[] = [];

  if (!draft.domain.trim()) {
    findings.push({ level: "fail", section: "Domain", message: "Domain is required." });
  } else {
    findings.push({ level: "pass", section: "Domain", message: `Domain set: ${draft.domain}` });
  }

  const goalWords = draft.goal.trim().split(/\s+/).filter(Boolean).length;
  if (!draft.goal.trim()) {
    findings.push({ level: "fail", section: "Goal", message: "Goal is required (1–2 concrete sentences)." });
  } else if (goalWords < 12) {
    findings.push({
      level: "warn",
      section: "Goal",
      message: "Goal looks short. Ensure it states what you'll produce, for whom, and what it achieves.",
    });
  } else {
    findings.push({ level: "pass", section: "Goal", message: "Goal is specific and deliverable-oriented." });
  }

  if (!draft.mainApp.trim()) {
    findings.push({ level: "fail", section: "Main app", message: "Main app is required from Priority App List." });
  } else {
    findings.push({ level: "pass", section: "Main app", message: `Main app: ${draft.mainApp}` });
  }

  if (!draft.startingInput.trim()) {
    findings.push({ level: "fail", section: "Starting input", message: "Starting input is required." });
  } else if (/blank file|from scratch|empty project/i.test(draft.startingInput)) {
    findings.push({
      level: "warn",
      section: "Starting input",
      message: "Avoid starting from a blank file—describe messy/unfinished existing work.",
    });
  } else {
    findings.push({ level: "pass", section: "Starting input", message: "Existing starting work described." });
  }

  if (!draft.chainVision.trim()) {
    findings.push({ level: "fail", section: "Chain vision", message: "Chain vision is required." });
  }

  if (!draft.expertiseWhat.trim() || !draft.expertiseWhy.trim() || !draft.expertiseNovice.trim()) {
    findings.push({
      level: "fail",
      section: "Expertise (1–3)",
      message: "All three Expertise fields (What, Why, Novice) must be filled.",
    });
  } else {
    findings.push({ level: "pass", section: "Expertise (1–3)", message: "All 3 expertise prompts answered." });
  }

  const judgmentLines = draft.anticipatedJudgmentCalls
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 5);
  if (judgmentLines.length < 3) {
    findings.push({
      level: "warn",
      section: "Anticipated judgment calls",
      message: "List at least 3 distinct judgment calls with trade-offs and dependencies.",
    });
  } else {
    findings.push({
      level: "pass",
      section: "Anticipated judgment calls",
      message: `${judgmentLines.length} judgment calls listed.`,
    });
  }

  if (
    !draft.workflowPhases.trim() ||
    !draft.workflowComplexity.trim() ||
    !draft.workflowConstraints.trim() ||
    !draft.workflowFileChanges.trim()
  ) {
    findings.push({
      level: "fail",
      section: "Workflow (1–4)",
      message: "All 4 Workflow fields (Phases, Rising complexity, Constraints, File changes) are required.",
    });
  } else {
    findings.push({ level: "pass", section: "Workflow (1–4)", message: "All 4 workflow sections completed." });
  }

  if (draft.inputFiles.length === 0) {
    findings.push({ level: "fail", section: "Input files", message: "Add at least 1 input file row (input 1)." });
  }
  if (draft.finalOutputFiles.length === 0) {
    findings.push({
      level: "fail",
      section: "Final output files",
      message: "Add at least 1 final output file row (final output 1).",
    });
  }

  const hasFail = findings.some((f) => f.level === "fail");
  const hasWarn = findings.some((f) => f.level === "warn");

  const statusLine = hasFail
    ? "PRE-CHECK RESULT: SENT BACK (Missing required fields)"
    : hasWarn
      ? "PRE-CHECK RESULT: PASSED WITH WARNINGS (Review items below before pasting)"
      : "PRE-CHECK RESULT: PASSED (Ready to copy & paste into Project Dawn!)";

  const lines = [
    statusLine,
    `Checked at: ${new Date().toLocaleString()}`,
    "",
    ...findings.map((f) => {
      const tag = f.level === "pass" ? "[PASS]" : f.level === "warn" ? "[WARN]" : "[FAIL]";
      return `${tag} ${f.section}: ${f.message}`;
    }),
  ];

  return {
    passed: !hasFail,
    report: lines.join("\n"),
    findings,
  };
}
