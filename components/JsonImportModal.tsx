"use client";

import { useState } from "react";
import { useBrowserAutosave } from "@/lib/use-browser-autosave";
import { FileJson, X, Upload } from "lucide-react";
import { createEmptyDraftPayload, type TaskDraftInput } from "@/lib/constants";

interface JsonImportModalProps {
  storageKey: string;
  open: boolean;
  onClose: () => void;
  currentDraft: TaskDraftInput;
  onImport: (payload: TaskDraftInput, mode: "new" | "replace") => Promise<void> | void;
}

const initialImportFields = { jsonText: "", mode: "new" as "new" | "replace" };

export function JsonImportModal({
  storageKey,
  open,
  onClose,
  currentDraft,
  onImport,
}: JsonImportModalProps) {
  const { value, update, status } = useBrowserAutosave(`${storageKey}:import:v1`, initialImportFields);
  const { jsonText, mode } = value;

  function setJsonText(text: string) {
    update((previous) => ({ ...previous, jsonText: text }));
  }

  function setMode(nextMode: typeof initialImportFields.mode) {
    update((previous) => ({ ...previous, mode: nextMode }));
  }

  const [error, setError] = useState("");

  if (!open || status === "loading") return null;

  function loadCurrentJson() {
    setJsonText(JSON.stringify(currentDraft, null, 2));
    setError("");
  }

  function loadBlankTemplate() {
    setJsonText(JSON.stringify(createEmptyDraftPayload("New Idea Draft"), null, 2));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("JSON must be an object with draft fields.");
      }
      const merged: TaskDraftInput = {
        ...createEmptyDraftPayload(parsed.title || "Imported Idea Draft"),
        ...parsed,
        inputFiles: Array.isArray(parsed.inputFiles) ? parsed.inputFiles : [],
        finalOutputFiles: Array.isArray(parsed.finalOutputFiles)
          ? parsed.finalOutputFiles
          : [],
      };
      await onImport(merged, mode);
      setJsonText("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON payload");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-2xl rounded-xl border border-[#e5e7eb] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#f0f2f5] px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <FileJson className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Import / Paste Draft JSON
              </h2>
              <p className="text-[11.5px] text-[#6b7280]">
                Paste a generated idea JSON to create a new draft or update the current one.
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

        <form onSubmit={handleSubmit} className="space-y-3 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadBlankTemplate}
              className="rounded border border-[#e5e7eb] bg-[#fafbfc] px-2.5 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-gray-100"
            >
              Load Blank Schema
            </button>
            <button
              type="button"
              onClick={loadCurrentJson}
              className="rounded border border-[#e5e7eb] bg-[#fafbfc] px-2.5 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-gray-100"
            >
              Load Current Draft JSON
            </button>
          </div>

          <textarea
            rows={12}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='{"title": "...", "domain": "...", "goal": "...", ...}'
            className="w-full rounded-md border border-[#e5e7eb] bg-[#fcfcfd] p-3 font-mono text-[11.5px] text-[#1f2937] focus:border-[#5548f0] focus:outline-none"
          />

          <div className="flex items-center gap-4 rounded-md bg-[#f9fafb] px-3 py-2 text-[12px] text-[#4b5563]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="import-mode"
                checked={mode === "new"}
                onChange={() => setMode("new")}
                className="accent-[#5548f0]"
              />
              <span>Create as new draft</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="import-mode"
                checked={mode === "replace"}
                onChange={() => setMode("replace")}
                className="accent-[#5548f0]"
              />
              <span>Overwrite current draft</span>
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
              disabled={!jsonText.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#5b4ff0] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#4c3fe2] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import Draft</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
