"use client";

import { CheckCircle2, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  IDEA_RUBRIC_ROWS,
  STATUS_META,
  type DraftStatus,
  type TaskDraftDTO,
  type TaskDraftInput,
} from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";
import { TechSetupView } from "@/components/TechSetupView";

interface OtherStepperViewProps {
  step: 1 | 2 | 4 | 5;
  draft: TaskDraftInput;
  onChange: (patch: Partial<TaskDraftInput>) => void;
  onGoToStep3: () => void;
}

export function OtherStepperView({
  step,
  draft,
  onChange,
  onGoToStep3,
}: OtherStepperViewProps) {
  if (step === 1) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#111827]">
            1. Welcome to Project Dawn!
          </h2>
          <p className="mt-1 text-[12.5px] text-[#6b7280]">
            Workspace overview for your AI training task idea drafting and screen-recording preparation.
          </p>
        </div>

        <div className="rounded-lg border border-[#e5e7eb] bg-[#fafbfc] p-4 space-y-2.5 text-[12.5px] text-[#374151]">
          <p className="font-semibold text-[#111827]">How to use this Task Helper</p>
          <ul className="list-disc pl-5 space-y-1.5 text-[#4b5563]">
            <li>
              Use <strong>Step 3: Create your idea</strong> to draft, generate, and refine every field required by Project Dawn.
            </li>
            <li>
              Click the <strong>Copy</strong> button next to any field (or <strong>Copy All</strong> at the top) to paste cleanly into the live Project Dawn portal.
            </li>
            <li>
              Click <strong>Generate Idea</strong> anytime to auto-fill all sections for a domain and topic, or use <strong>Import JSON</strong> to load drafts created in chat.
            </li>
            <li>
              Run <strong>Submit idea</strong> at the bottom of Step 3 to trigger the built-in Project Dawn rule pre-check before pasting on the live site.
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={onGoToStep3}
          className="rounded-md bg-[#5b4ff0] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#4c3fe2]"
        >
          Go to Step 3: Create your idea
        </button>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#111827]">
            2. Task Basics & Scratchpad
          </h2>
          <p className="mt-1 text-[12.5px] text-[#6b7280]">
            Track your internal draft title, workflow status, and pre-ideation notes.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#1f2937]">
              Internal Draft Title
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Short name to identify this draft in your list..."
              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#1f2937]">
              Draft Status
            </label>
            <select
              value={draft.status}
              onChange={(e) => onChange({ status: e.target.value as DraftStatus })}
              className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
            >
              {(Object.keys(STATUS_META) as DraftStatus[]).map((key) => (
                <option key={key} value={key}>
                  {STATUS_META[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#1f2937]">
              Task Basics Notes
            </label>
            <textarea
              rows={6}
              value={draft.taskBasicsNotes}
              onChange={(e) => onChange({ taskBasicsNotes: e.target.value })}
              placeholder="Links to starter repos, datasets, CC0 sources, or Slack reviewer notes..."
              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <TechSetupView
        checklist={draft.techSetupChecklist}
        onChange={(techSetupChecklist) => onChange({ techSetupChecklist })}
      />
    );
  }

  // Step 5
  const sub = draft.submissionNotes;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[16px] font-semibold text-[#111827]">
          5. Submit your task
        </h2>
        <p className="mt-1 text-[12.5px] text-[#6b7280]">
          Track your Deliverables.zip, Metadata.rtf Request, and actual judgment calls made during recording.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[13px] font-semibold text-[#1f2937]">
              Metadata.rtf Request (copied from Goal)
            </label>
            <CopyButton value={draft.goal} label="Copy Goal" />
          </div>
          <div className="rounded-md border border-[#e5e7eb] bg-[#fafbfc] p-3 text-[12.5px] text-[#4b5563]">
            {draft.goal || "No Goal filled in Step 3 yet."}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[13px] font-semibold text-[#1f2937]">
              Actual Judgment Calls Made (post-recording)
            </label>
            <CopyButton value={sub.actualJudgmentCalls} />
          </div>
          <textarea
            rows={6}
            value={sub.actualJudgmentCalls}
            onChange={(e) =>
              onChange({
                submissionNotes: { ...sub, actualJudgmentCalls: e.target.value },
              })
            }
            placeholder="1. ...\n2. ...\n3. ..."
            className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-[12.5px] text-[#374151] cursor-pointer">
          <input
            type="checkbox"
            checked={sub.metadataRtfPrepared}
            onChange={() =>
              onChange({
                submissionNotes: {
                  ...sub,
                  metadataRtfPrepared: !sub.metadataRtfPrepared,
                },
              })
            }
            className="h-4 w-4 accent-[#5b4ff0]"
          />
          <span>
            Deliverables.zip verified (input 1..N + final output 1..N + Metadata.rtf)
          </span>
        </label>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-[#1f2937]">
            Submission Notes
          </label>
          <textarea
            rows={4}
            value={sub.notes}
            onChange={(e) =>
              onChange({
                submissionNotes: { ...sub, notes: e.target.value },
              })
            }
            placeholder="Recording duration, Studio link, reviewer feedback..."
            className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

interface SidebarSectionViewProps {
  section: "Project Guide" | "Announcements" | "Dashboards" | "My tasks" | "Weekly Leaderboard";
  drafts: TaskDraftDTO[];
  activeDraftId: string | null;
  onSelectDraft: (draft: TaskDraftDTO) => void;
  onCreateNew: () => void;
  onOpenGenerator: () => void;
  onDeleteDraft: (id: string) => void;
}

export function SidebarSectionView({
  section,
  drafts,
  activeDraftId,
  onSelectDraft,
  onCreateNew,
  onOpenGenerator,
  onDeleteDraft,
}: SidebarSectionViewProps) {
  if (section === "Project Guide") {
    return (
      <div className="max-w-[820px] mx-auto px-8 py-7 space-y-6">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">
            Project Guide — Idea Criteria Reference
          </h1>
          <p className="mt-1 text-[12.5px] text-[#6b7280]">
            Quick reference of the Do / Don&apos;t criteria used during automatic Idea Check and human review.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#e5e7eb]">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-[#e5e7eb] bg-[#fafbfc] text-[#4b5563]">
              <tr>
                <th className="px-4 py-2.5 font-semibold w-36">Part of an idea</th>
                <th className="px-4 py-2.5 font-semibold">Do</th>
                <th className="px-4 py-2.5 font-semibold">Don&apos;t</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5]">
              {IDEA_RUBRIC_ROWS.map((row) => (
                <tr key={row.part} className="align-top">
                  <td className="px-4 py-3 font-medium text-[#111827]">{row.part}</td>
                  <td className="px-4 py-3 text-[#374151] leading-relaxed">{row.doText}</td>
                  <td className="px-4 py-3 text-[#4b5563] leading-relaxed">{row.dontText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === "My tasks" || section === "Dashboards") {
    const counts = {
      total: drafts.length,
      ready: drafts.filter((d) => d.status === "ready").length,
      inProgress: drafts.filter((d) => d.status === "in_progress").length,
      completed: drafts.filter((d) => d.status === "completed").length,
    };

    return (
      <div className="max-w-[900px] mx-auto px-8 py-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[18px] font-semibold text-[#111827]">
              {section === "Dashboards" ? "Task Drafts Dashboard" : "My Task Drafts"}
            </h1>
            <p className="mt-1 text-[12.5px] text-[#6b7280]">
              Select any draft to edit in Step 3 or copy-paste its sections into Project Dawn.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#374151] hover:bg-gray-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Blank Draft</span>
            </button>
            <button
              type="button"
              onClick={onOpenGenerator}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#5b4ff0] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#4c3fe2]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Idea</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Total Drafts", value: counts.total },
            { label: "Ready to Paste", value: counts.ready },
            { label: "In Progress", value: counts.inProgress },
            { label: "Completed", value: counts.completed },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-[#eceef2] bg-white p-3.5"
            >
              <p className="text-[11.5px] text-[#6b7280]">{stat.label}</p>
              <p className="mt-1 text-[20px] font-semibold text-[#111827]">{stat.value}</p>
            </div>
          ))}
        </div>

        {drafts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#d1d5db] p-8 text-center text-[13px] text-[#6b7280]">
            No drafts yet. Click <strong>New Blank Draft</strong> or{" "}
            <strong>Generate Idea</strong> to create one.
          </div>
        ) : (
          <div className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e5e7eb] bg-white">
            {drafts.map((d, index) => {
              const meta = STATUS_META[d.status] ?? STATUS_META.draft;
              const isActive = d._id === activeDraftId;
              return (
                <div
                  key={d._id}
                  className={`flex items-center justify-between gap-4 px-4 py-3 hover:bg-[#fafbfc] ${
                    isActive ? "bg-indigo-50/40" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDraft(d)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <span className="min-w-[4ch] shrink-0 text-right text-[12px] font-medium tabular-nums text-[#4b5563]">
                      {index + 1}.
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-[#111827]">
                          {d.title || "Untitled Idea Draft"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium ${meta.bg} ${meta.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-[#6b7280]">
                        {d.domain || "No domain"} {d.mainApp ? `• ${d.mainApp}` : ""}
                      </span>
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDraft(d)}
                      className="rounded border border-[#e5e7eb] px-2.5 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-white"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(d._id)}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete draft"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[780px] mx-auto px-8 py-7 space-y-4">
      <h1 className="text-[18px] font-semibold text-[#111827]">{section}</h1>
      <div className="rounded-lg border border-[#eceef2] bg-[#fafbfc] p-5 text-[13px] text-[#4b5563] flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-[#5b4ff0] shrink-0" />
        <p>
          Switch back to{" "}
          <strong>Tasks</strong> in the left sidebar to work on your Step 3 idea drafts.
        </p>
      </div>
    </div>
  );
}
