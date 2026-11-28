"use client";

import Image from "next/image";
import { useId } from "react";
import { ChevronDown, Video } from "lucide-react";
import type { TaskDraftInput } from "@/lib/constants";

const checks = [
  { key: "taskRecorderReady", label: "TaskRecorder is ready and the Goal is in the Request field" },
  { key: "cleanDesktop", label: "Desktop, tabs, and project files are clear of private information" },
  { key: "inputFilesNamed", label: "Input files are prepared and match the list in Step 3" },
  { key: "commercialLicensesChecked", label: "App licenses allow commercial and AI training use" },
] as const;

type TechChecklist = TaskDraftInput["techSetupChecklist"];

export function TechSetupView({
  checklist,
  onChange,
}: {
  checklist: TechChecklist;
  onChange: (checklist: TechChecklist) => void;
}) {
  const notesId = useId();
  const completed = checks.filter(({ key }) => checklist[key]).length;

  return (
    <div className="@container space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-gray-950">Set up your tech</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
          Start setup while your idea is under review. Wait for approval before recording the task.
        </p>
      </div>

      <details open className="group overflow-hidden rounded-xl border border-gray-200 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 [&::-webkit-details-marker]:hidden sm:px-5">
          <Video aria-hidden="true" className="size-5 shrink-0 text-indigo-600" />
          <span className="flex-1 text-base font-semibold text-gray-950">TaskRecorder troubleshooting</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-gray-500 group-open:rotate-180" />
        </summary>

        <div className="border-t border-gray-200 bg-gray-50 p-3 sm:p-5">
          <Image
            src="/taskrecorder.png"
            alt="TaskRecorder troubleshooting reference showing the macOS verification alert beside Privacy & Security settings"
            width={1404}
            height={606}
            unoptimized
            className="mx-auto h-auto w-full rounded-md"
          />
        </div>
      </details>

      <div className="grid gap-4 @min-[600px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-label="Recording checklist" className="rounded-xl border border-gray-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-950">Recording checklist</h3>
            <span className="text-xs tabular-nums text-gray-600">{completed} of {checks.length} complete</span>
          </div>
          <div className="mt-3 divide-y divide-gray-100">
            {checks.map(({ key, label }) => (
              <label key={key} className="flex cursor-pointer items-start gap-2.5 py-2 text-sm text-gray-700">
                <input type="checkbox" checked={checklist[key]} onChange={(event) => onChange({ ...checklist, [key]: event.target.checked })} className="mt-0.5 size-4 shrink-0 accent-indigo-600" />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </section>

        <div className="flex flex-col rounded-xl border border-gray-200 p-4 sm:p-5">
          <label htmlFor={notesId} className="text-sm font-semibold text-gray-950">Environment &amp; tech setup notes</label>
          <textarea
            id={notesId}
            rows={5}
            value={checklist.notes}
            onChange={(event) => onChange({ ...checklist, notes: event.target.value })}
            placeholder="Local ports, display settings, or recording issues to revisit"
            className="mt-3 min-h-28 w-full flex-1 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800 placeholder:text-gray-500 focus:border-indigo-600 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
