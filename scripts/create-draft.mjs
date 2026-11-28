import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadDotEnv();
  const uri = process.env.MONGODB_URI?.trim() || process.env.DATABASE_URL?.trim();
  if (!uri) {
    console.error("Error: Set MONGODB_URI or DATABASE_URL in .env");
    process.exit(1);
  }

  const inputArg = process.argv[2];
  if (!inputArg) {
    console.error("Usage: node scripts/create-draft.mjs <path-to-draft.json>");
    process.exit(1);
  }

  const jsonPath = path.resolve(process.cwd(), inputArg);
  const raw = fs.readFileSync(jsonPath, "utf8");
  const payload = JSON.parse(raw);

  await mongoose.connect(uri);
  const collection = mongoose.connection.collection("taskdrafts");
  const now = new Date();
  const doc = {
    title: payload.title || payload.goal?.slice(0, 60) || "Untitled Idea Draft",
    status: payload.status || "ready",
    tags: payload.tags || [],
    instructionsNotes: payload.instructionsNotes || "",
    domain: payload.domain || "",
    goal: payload.goal || "",
    mainApp: payload.mainApp || "",
    supportingApps: payload.supportingApps || "",
    suggestApp: payload.suggestApp || "",
    appRelevance: payload.appRelevance || "",
    chainType: payload.chainType || "Start of a chain",
    parentTaskLink: payload.parentTaskLink || "",
    startingInput: payload.startingInput || "",
    chainVision: payload.chainVision || "",
    expertiseWhat: payload.expertiseWhat || "",
    expertiseWhy: payload.expertiseWhy || "",
    expertiseNovice: payload.expertiseNovice || "",
    anticipatedJudgmentCalls: payload.anticipatedJudgmentCalls || "",
    workflowPhases: payload.workflowPhases || "",
    workflowComplexity: payload.workflowComplexity || "",
    workflowConstraints: payload.workflowConstraints || "",
    workflowFileChanges: payload.workflowFileChanges || "",
    inputFiles: Array.isArray(payload.inputFiles) ? payload.inputFiles : [],
    finalOutputFiles: Array.isArray(payload.finalOutputFiles) ? payload.finalOutputFiles : [],
    ideaCheckReport: payload.ideaCheckReport || "",
    taskBasicsNotes: payload.taskBasicsNotes || "",
    techSetupChecklist: payload.techSetupChecklist || {
      taskRecorderReady: false,
      cleanDesktop: false,
      inputFilesNamed: false,
      commercialLicensesChecked: false,
      notes: "",
    },
    submissionNotes: payload.submissionNotes || {
      deliverablesZipName: "Deliverables.zip",
      metadataRtfPrepared: false,
      actualJudgmentCalls: "",
      notes: "",
    },
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(doc);
  console.log("Created TaskDraft with ID:", result.insertedId.toString());
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
