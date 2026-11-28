"use client";

import { useState } from "react";
import { useBrowserAutosave } from "@/lib/use-browser-autosave";
import { Sparkles, X, Loader2 } from "lucide-react";
import {
  CHAIN_OPTIONS,
  DOMAIN_OPTIONS,
  PRIORITY_APP_OPTIONS,
  type TaskDraftInput,
} from "@/lib/constants";

interface GenerateIdeaModalProps {
  storageKey: string;
  open: boolean;
  onClose: () => void;
  onGenerated: (idea: TaskDraftInput, mode: "new" | "replace") => Promise<void> | void;
}

const QUICK_SCENARIOS = [
  {
    label: "Next.js + DB Migration Drift",
    domain: "Software Engineering (Brownfield Repos, CI/CD, Cloud & Infra)",
    mainApp: "Cursor",
    supportingApps: "Vercel, Postman",
    topic: "Resolving non-production PostgreSQL schema migration drift and broken API endpoints in an existing Next.js app",
  },
  {
    label: "Financial Variance Reconciliation",
    domain: "Finance, Accounting & Financial Modeling",
    mainApp: "Google Sheets",
    supportingApps: "Excel (Browser)",
    topic: "Multi-entity quarterly revenue & expense reconciliation with broken lookup formulas and currency mismatches",
  },
  {
    label: "Figma Accessibility & Grid Audit",
    domain: "UI/UX, Product Design & 3D Modeling",
    mainApp: "Figma",
    supportingApps: "Notion",
    topic: "Refactoring a legacy multi-screen SaaS checkout flow to fix contrast ratios, auto-layout constraints, and token drift",
  },
  {
    label: "Express API Production Fix",
    domain: "Software Engineering (Full-Stack Web, APIs & Databases)",
    mainApp: "Cursor",
    supportingApps: "Postman, Docker Desktop",
    topic: "Diagnosing connection pool exhaustion, CORS misconfiguration, and failing webhook retries in a containerized Express backend",
  },
];

const initialGeneratorFields = {
  domain: DOMAIN_OPTIONS[0],
  mainApp: "Cursor",
  supportingApps: "Postman",
  chainType: "Start of a chain",
  parentTaskLink: "",
  topic: "",
  mode: "new" as "new" | "replace",
};

export function GenerateIdeaModal({
  storageKey,
  open,
  onClose,
  onGenerated,
}: GenerateIdeaModalProps) {
  const { value, update, status } = useBrowserAutosave(`${storageKey}:generator:v1`, initialGeneratorFields);
  const { domain, mainApp, supportingApps, chainType, parentTaskLink, topic, mode } = value;

  function changeFields(patch: Partial<typeof initialGeneratorFields>) {
    update((previous) => ({ ...previous, ...patch }));
  }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open || status === "loading") return null;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/generate-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain,
          mainApp,
          supportingApps,
          chainType,
          parentTaskLink,
          topic,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate idea");
      }
      await onGenerated(data.idea, mode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate idea");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-xl rounded-xl border border-[#e5e7eb] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#f0f2f5] px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-50 text-[#5548f0]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Generate Complete Idea Draft
              </h2>
              <p className="text-[11.5px] text-[#6b7280]">
                Fills every Project Dawn section ready to review and copy-paste.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4 px-5 py-4">
          <div>
            <p className="mb-1.5 text-[11.5px] font-medium text-[#6b7280]">
              Quick topic presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SCENARIOS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    const { domain, mainApp, supportingApps, topic } = preset;
                    changeFields({ domain, mainApp, supportingApps, topic });
                  }}
                  className="rounded-full border border-[#e5e7eb] bg-[#fafbfc] px-2.5 py-1 text-[11px] font-medium text-[#374151] hover:border-[#5548f0] hover:bg-indigo-50/50 hover:text-[#4338ca]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#374151]">
                Domain
              </label>
              <select
                value={domain}
                onChange={(e) => changeFields({ domain: e.target.value })}
                className="w-full rounded-md border border-[#e5e7eb] bg-white px-2.5 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
              >
                {DOMAIN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#374151]">
                Main app (Priority List)
              </label>
              <select
                value={mainApp}
                onChange={(e) => changeFields({ mainApp: e.target.value })}
                className="w-full rounded-md border border-[#e5e7eb] bg-white px-2.5 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
              >
                {PRIORITY_APP_OPTIONS.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#374151]">
                Supporting apps (comma-separated)
              </label>
              <input
                type="text"
                value={supportingApps}
                onChange={(e) => changeFields({ supportingApps: e.target.value })}
                placeholder="e.g. Postman, Docker Desktop"
                className="w-full rounded-md border border-[#e5e7eb] px-2.5 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#374151]">
                Chain
              </label>
              <select
                value={chainType}
                onChange={(e) => changeFields({ chainType: e.target.value })}
                className="w-full rounded-md border border-[#e5e7eb] bg-white px-2.5 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
              >
                {CHAIN_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chainType === "Continue a chain" && (
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#374151]">
                Parent task Studio link
              </label>
              <input
                type="text"
                value={parentTaskLink}
                onChange={(e) => changeFields({ parentTaskLink: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-md border border-[#e5e7eb] px-2.5 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#374151]">
              Task scenario / topic focus
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => changeFields({ topic: e.target.value })}
              placeholder="Describe what problem, brownfield project, or dataset you want to work on..."
              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[12.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-4 rounded-md bg-[#f9fafb] px-3 py-2 text-[12px] text-[#4b5563]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="gen-mode"
                checked={mode === "new"}
                onChange={() => changeFields({ mode: "new" })}
                className="accent-[#5548f0]"
              />
              <span>Create as a new draft</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="gen-mode"
                checked={mode === "replace"}
                onChange={() => changeFields({ mode: "replace" })}
                className="accent-[#5548f0]"
              />
              <span>Fill current open draft</span>
            </label>
          </div>

          {status === "unavailable" && <p role="status" className="text-xs text-amber-700">Browser autosave unavailable</p>}

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#f0f2f5] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#e5e7eb] px-3.5 py-1.5 text-[12.5px] font-medium text-[#374151] hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#5b4ff0] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#4c3fe2] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate All Sections</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
