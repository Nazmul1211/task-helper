import mongoose, { Schema, type Model } from "mongoose";
import type { TaskDraftInput } from "@/lib/constants";

export interface TaskDraftDocument extends TaskDraftInput, mongoose.Document {
  createdAt: Date;
  updatedAt: Date;
}

const FileItemSchema = new Schema(
  {
    name: { type: String, default: "" },
    fileType: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: true }
);

const TaskDraftSchema = new Schema<TaskDraftDocument>(
  {
    title: { type: String, required: true, trim: true, default: "Untitled Idea Draft" },
    status: {
      type: String,
      enum: ["draft", "ready", "submitted", "in_progress", "completed"],
      default: "draft",
    },
    tags: { type: [String], default: [] },
    instructionsNotes: { type: String, default: "" },

    // Describe idea
    domain: { type: String, default: "" },
    goal: { type: String, default: "" },

    // Describe Apps
    mainApp: { type: String, default: "" },
    supportingApps: { type: String, default: "" },
    suggestApp: { type: String, default: "" },
    appRelevance: { type: String, default: "" },

    // Select Chain
    chainType: { type: String, default: "Start of a chain" },
    parentTaskLink: { type: String, default: "" },
    startingInput: { type: String, default: "" },
    chainVision: { type: String, default: "" },

    // Describe Expertise and workflow
    expertiseWhat: { type: String, default: "" },
    expertiseWhy: { type: String, default: "" },
    expertiseNovice: { type: String, default: "" },
    anticipatedJudgmentCalls: { type: String, default: "" },
    workflowPhases: { type: String, default: "" },
    workflowComplexity: { type: String, default: "" },
    workflowConstraints: { type: String, default: "" },
    workflowFileChanges: { type: String, default: "" },
    inputFiles: { type: [FileItemSchema], default: [] },
    finalOutputFiles: { type: [FileItemSchema], default: [] },

    // Idea check result
    ideaCheckReport: { type: String, default: "" },

    // Other stepper tabs
    taskBasicsNotes: { type: String, default: "" },
    techSetupChecklist: {
      taskRecorderReady: { type: Boolean, default: false },
      cleanDesktop: { type: Boolean, default: false },
      inputFilesNamed: { type: Boolean, default: false },
      commercialLicensesChecked: { type: Boolean, default: false },
      notes: { type: String, default: "" },
    },
    submissionNotes: {
      deliverablesZipName: { type: String, default: "Deliverables.zip" },
      metadataRtfPrepared: { type: Boolean, default: false },
      actualJudgmentCalls: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

export const TaskDraft: Model<TaskDraftDocument> =
  mongoose.models.TaskDraft ||
  mongoose.model<TaskDraftDocument>("TaskDraft", TaskDraftSchema);
