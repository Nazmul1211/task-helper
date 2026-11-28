export interface FileItem {
  _id?: string;
  name: string;
  fileType: string;
  description: string;
}

export type DraftStatus =
  | "draft"
  | "ready"
  | "submitted"
  | "in_progress"
  | "completed";

export interface TaskDraftDTO {
  _id: string;
  title: string;
  status: DraftStatus;
  tags: string[];
  instructionsNotes: string;

  // Describe idea
  domain: string;
  goal: string;

  // Describe Apps
  mainApp: string;
  supportingApps: string;
  suggestApp: string;
  appRelevance: string;

  // Select Chain
  chainType: string;
  parentTaskLink: string;
  startingInput: string;
  chainVision: string;

  // Describe Expertise and workflow
  expertiseWhat: string;
  expertiseWhy: string;
  expertiseNovice: string;
  anticipatedJudgmentCalls: string;
  workflowPhases: string;
  workflowComplexity: string;
  workflowConstraints: string;
  workflowFileChanges: string;
  inputFiles: FileItem[];
  finalOutputFiles: FileItem[];

  // Idea check result
  ideaCheckReport: string;

  // Other stepper tabs (optional workflow helpers)
  taskBasicsNotes: string;
  techSetupChecklist: {
    taskRecorderReady: boolean;
    cleanDesktop: boolean;
    inputFilesNamed: boolean;
    commercialLicensesChecked: boolean;
    notes: string;
  };
  submissionNotes: {
    deliverablesZipName: string;
    metadataRtfPrepared: boolean;
    actualJudgmentCalls: string;
    notes: string;
  };

  createdAt: string;
  updatedAt: string;
}

export type TaskDraftInput = Omit<TaskDraftDTO, "_id" | "createdAt" | "updatedAt">;

export function createEmptyDraftPayload(title = "Untitled Idea Draft"): TaskDraftInput {
  return {
    title,
    status: "draft",
    tags: [],
    instructionsNotes: "",

    domain: "",
    goal: "",

    mainApp: "",
    supportingApps: "",
    suggestApp: "",
    appRelevance: "",

    chainType: "Start of a chain",
    parentTaskLink: "",
    startingInput: "",
    chainVision: "",

    expertiseWhat: "",
    expertiseWhy: "",
    expertiseNovice: "",
    anticipatedJudgmentCalls: "",
    workflowPhases: "",
    workflowComplexity: "",
    workflowConstraints: "",
    workflowFileChanges: "",
    inputFiles: [],
    finalOutputFiles: [],

    ideaCheckReport: "",

    taskBasicsNotes: "",
    techSetupChecklist: {
      taskRecorderReady: false,
      cleanDesktop: false,
      inputFilesNamed: false,
      commercialLicensesChecked: false,
      notes: "",
    },
    submissionNotes: {
      deliverablesZipName: "Deliverables.zip",
      metadataRtfPrepared: false,
      actualJudgmentCalls: "",
      notes: "",
    },
  };
}

export const DOMAIN_OPTIONS = [
  "Software Engineering (Brownfield Repos, CI/CD, Cloud & Infra)",
  "Software Engineering (Full-Stack Web, APIs & Databases)",
  "Software Engineering (Mobile, Desktop & Embedded)",
  "Data Science, Analytics & BI",
  "Finance, Accounting & Financial Modeling",
  "Architecture, CAD & Civil Engineering",
  "UI/UX, Product Design & 3D Modeling",
  "Audio Engineering & Music Production",
  "Video Editing & Motion Graphics",
  "Legal, Compliance & Operations",
  "Scientific Research & Bioinformatics",
];

export const PRIORITY_APP_OPTIONS = [
  "Cursor",
  "VS Code",
  "Google Sheets",
  "Excel (Browser)",
  "Figma",
  "AutoCAD",
  "Revit",
  "Blender",
  "QGIS",
  "DaVinci Resolve",
  "Adobe Premiere Pro",
  "Ableton Live",
  "Logic Pro",
  "RStudio",
  "JupyterLab",
  "Postman",
  "Docker Desktop",
  "DBeaver",
  "Notion",
];

export const CHAIN_OPTIONS = [
  "Start of a chain",
  "Continue a chain",
];

export const IDEA_RUBRIC_ROWS = [
  {
    part: "Domain and Goal",
    doText:
      "Name your professional field. Write the goal in one or two sentences: what you'll do and what you'll deliver. You'll paste it into TaskRecorder and the Metadata.rtf Request.",
    dontText:
      'Write a vague goal ("analyze some data"). Describe more than one task.',
  },
  {
    part: "Apps",
    doText:
      "Pick your main app from the Priority App List. It must take up the largest share of your recording. Type in supporting apps that add real value and allow commercial and AI-training use.",
    dontText:
      "Add apps to make the task look more complex. Use apps whose license or terms forbid commercial or AI-training use.",
  },
  {
    part: "Chain",
    doText:
      "Start a chain: give your starting input and why, plus your chain vision. Continue a chain: paste your parent task's Studio link and say how this task goes deeper.",
    dontText:
      "Start from a blank file. Start from a clean, finished deliverable without saying how you'll change it in a complex way.",
  },
  {
    part: "Expertise",
    doText:
      "Answer all three: what needs years of experience, why it takes years, and how someone without that experience would fail and why you wouldn't.",
    dontText:
      'Write "this needs senior expertise" as proof. Pad the idea to sound harder than it is.',
  },
  {
    part: "Workflow",
    doText:
      "Give the main phases, how each builds on an earlier one, how the work gets harder, the real constraints that shape your decisions, and how your input files will change.",
    dontText:
      "Count on more apps for complexity. Only view, filter or slightly edit your input files.",
  },
  {
    part: "Whole idea",
    doText:
      "Use concrete names, numbers and files. Write every field yourself. Use free files only (CC0 or public domain).",
    dontText:
      "Use AI to write any field (brainstorm only with Gemini or Maven). Make input files with anything but Gemini, or after you start recording. Use AI while recording.",
  },
];

export const STATUS_META: Record<
  DraftStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  draft: {
    label: "Draft",
    bg: "bg-slate-100",
    text: "text-slate-700",
    dot: "bg-slate-400",
  },
  ready: {
    label: "Ready to Paste",
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
  },
  submitted: {
    label: "Submitted",
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  in_progress: {
    label: "In Progress",
    bg: "bg-blue-50",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  completed: {
    label: "Completed",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
};
