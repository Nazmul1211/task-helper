"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Database,
  FileJson,
  FileText,
  LayoutGrid,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRight,
  LogOut,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  User,
  Wrench,
  CopyPlus,
  RotateCcw,
} from "lucide-react";
import {
  CHAIN_OPTIONS,
  DOMAIN_OPTIONS,
  IDEA_RUBRIC_ROWS,
  PRIORITY_APP_OPTIONS,
  STATUS_META,
  createEmptyDraftPayload,
  type DraftStatus,
  type TaskDraftDTO,
  type TaskDraftInput,
} from "@/lib/constants";
import { draftFields } from "@/lib/draft-payload";
import { useBrowserAutosave } from "@/lib/use-browser-autosave";
import { runLocalIdeaPreCheck } from "@/lib/idea-checker";
import { formatDraftAsMarkdown } from "@/lib/export-utils";
import { CopyButton } from "@/components/CopyButton";
import { FileListField } from "@/components/FileListField";
import { GenerateIdeaModal } from "@/components/GenerateIdeaModal";
import { JsonImportModal } from "@/components/JsonImportModal";
import { OtherStepperView, SidebarSectionView } from "@/components/StepOtherViews";

type NavItem =
  | "Project Guide"
  | "Announcements"
  | "Dashboards"
  | "My tasks"
  | "Weekly Leaderboard"
  | "Tasks";

function PinIcon() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center text-[13px] leading-none"
    >
      📍
    </span>
  );
}

function AccordionHeader({
  title,
  open,
  onToggle,
  pin = false,
  size = "md",
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  pin?: boolean;
  size?: "lg" | "md" | "sm";
}) {
  const textClass =
    size === "lg"
      ? "text-[14.5px] font-semibold text-[#111827]"
      : size === "sm"
        ? "text-[12.5px] font-semibold text-[#1f2937]"
        : "text-[13.5px] font-semibold text-[#111827]";

  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center gap-2 text-left py-1 group"
    >
      {open ? (
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6b7280] group-hover:text-[#111827]" />
      ) : (
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6b7280] group-hover:text-[#111827]" />
      )}
      {pin && <PinIcon />}
      <span className={textClass}>{title}</span>
    </button>
  );
}

type BrowserDraft = { payload: TaskDraftInput; pending: boolean; updatedAt: string };
type BrowserWorkspace = { activeId: string | null; entries: Record<string, BrowserDraft> };

const emptyDraft = createEmptyDraftPayload();
const emptyWorkspace: BrowserWorkspace = { activeId: null, entries: {} };
const localPrefix = "local:";

function newLocalId() {
  const bytes = window.crypto.getRandomValues(new Uint8Array(12));
  return localPrefix + Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function draftPayload(draft: TaskDraftDTO): TaskDraftInput {
  const fields = draftFields(draft);
  return {
    ...emptyDraft,
    ...fields,
    techSetupChecklist: { ...emptyDraft.techSetupChecklist, ...fields.techSetupChecklist },
    submissionNotes: { ...emptyDraft.submissionNotes, ...fields.submissionNotes },
  };
}

export function DawnDashboard({ email }: { email: string }) {
  const [activeNav, setActiveNav] = useState<NavItem>("Tasks");
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5>(3);

  // Panels matching the screenshots' left/middle/right toggle handles
  const [middlePanelOpen, setMiddlePanelOpen] = useState(true);
  const [rightPreviewOpen, setRightPreviewOpen] = useState(false);

  // Instructions cards in middle panel
  const [inst1Open, setInst1Open] = useState(true);
  const [inst2Open, setInst2Open] = useState(true);
  const [editingNotes, setEditingNotes] = useState(false);

  // Step 3 section accordions (matching initial open/collapsed states in screenshots)
  const [openCreateIdea, setOpenCreateIdea] = useState(true);
  const [openGoalOfIdea, setOpenGoalOfIdea] = useState(true);
  const [openComplexity, setOpenComplexity] = useState(false);
  const [openChainGuide, setOpenChainGuide] = useState(false);
  const [openDescribeIdea, setOpenDescribeIdea] = useState(true);
  const [openDescribeApps, setOpenDescribeApps] = useState(true);
  const [openSelectChain, setOpenSelectChain] = useState(true);
  const [openExpertiseWorkflow, setOpenExpertiseWorkflow] = useState(true);
  const [openIdeaCheckResult, setOpenIdeaCheckResult] = useState(true);

  // Database & drafts state
  const [dbConfigured, setDbConfigured] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string>("");
  const [databaseDrafts, setDatabaseDrafts] = useState<TaskDraftDTO[]>([]);
  const storageKey = `task-helper:${email}`;
  const { value: workspace, current, update: updateWorkspace, status: storageStatus } =
    useBrowserAutosave(`${storageKey}:drafts:v1`, emptyWorkspace);
  const activeDraftId = workspace.activeId;
  const activeDraft = activeDraftId ? workspace.entries[activeDraftId] : undefined;
  const formState = activeDraft?.payload ?? emptyDraft;
  const savingRequest = useRef(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(true);
  const [copiedAll, setCopiedAll] = useState(false);

  // Modals
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Custom input toggle for Domain / Main App if user types something outside preset list
  const [customDomainMode, setCustomDomainMode] = useState<boolean | null>(null);
  const showCustomDomain = customDomainMode ?? Boolean(formState.domain && !DOMAIN_OPTIONS.includes(formState.domain));
  const [customAppMode, setCustomAppMode] = useState<boolean | null>(null);
  const showCustomApp = customAppMode ?? Boolean(formState.mainApp && !PRIORITY_APP_OPTIONS.includes(formState.mainApp));

  const loadDrafts = useCallback(async (signal: AbortSignal) => {
    try {
      const res = await fetch("/api/drafts", { cache: "no-store", signal });
      const data = await res.json();
      if (signal.aborted) return;
      if (typeof data.dbConfigured === "boolean") setDbConfigured(data.dbConfigured);
      if (!res.ok) throw new Error(data.error || "Could not load drafts from MongoDB");

      const list: TaskDraftDTO[] = Array.isArray(data.drafts) ? data.drafts : [];
      setDatabaseDrafts(list);
      const id = current.current.activeId;
      const selected = id ? list.find((draft) => draft._id === id) : list[0];
      if (selected && !current.current.entries[selected._id]?.pending) {
        const payload = draftPayload(selected);
        updateWorkspace((previous) => ({
          activeId: selected._id,
          entries: {
            ...previous.entries,
            [selected._id]: { payload, pending: false, updatedAt: selected.updatedAt },
          },
        }));
      }
    } catch (err) {
      if (!signal.aborted) {
        setDbError(err instanceof Error ? err.message : "Network error loading drafts");
      }
    } finally {
      if (!signal.aborted) setLoadingDrafts(false);
    }
  }, [current, updateWorkspace]);

  const storageReady = storageStatus !== "loading";
  useEffect(() => {
    if (!storageReady) return;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void loadDrafts(controller.signal);
    });
    return () => controller.abort();
  }, [storageReady, loadDrafts]);

  const displayedDrafts = useMemo(() => {
    const list = new Map(databaseDrafts.map((draft) => [draft._id, draft]));
    for (const [id, entry] of Object.entries(workspace.entries)) {
      const remote = list.get(id);
      if (!remote || entry.pending) {
        list.set(id, {
          ...entry.payload,
          _id: id,
          createdAt: remote?.createdAt ?? entry.updatedAt,
          updatedAt: entry.updatedAt,
        });
      }
    }
    return Array.from(list.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [databaseDrafts, workspace.entries]);

  function selectDraftObject(draft: TaskDraftDTO) {
    setCustomDomainMode(null);
    setCustomAppMode(null);
    const id = draft._id;
    updateWorkspace((previous) => ({
      activeId: id,
      entries: {
        ...previous.entries,
        [id]: previous.entries[id]?.pending
          ? previous.entries[id]
          : { payload: draftPayload(draft), pending: false, updatedAt: draft.updatedAt },
      },
    }));
  }

  function storeDraft(payload: TaskDraftInput, id = current.current.activeId ?? newLocalId()) {
    updateWorkspace((previous) => ({
      activeId: id,
      entries: {
        ...previous.entries,
        [id]: { payload, pending: true, updatedAt: new Date().toISOString() },
      },
    }));
  }

  async function persistDraft() {
    if (!dbConfigured || loadingDrafts || savingRequest.current) return;
    if (!current.current.activeId) storeDraft(emptyDraft);
    const { activeId: targetId, entries } = current.current;
    if (!targetId) return;
    const snapshot = entries[targetId];
    const isNew = targetId.startsWith(localPrefix);
    savingRequest.current = true;
    setSaving(true);
    setDbError("");
    try {
      const res = await fetch(isNew ? "/api/drafts" : `/api/drafts/${targetId}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isNew ? { ...snapshot.payload, draftId: targetId.slice(localPrefix.length) } : snapshot.payload
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save to MongoDB");
      const saved: TaskDraftDTO = data.draft;
      setDatabaseDrafts((prev) => [saved, ...prev.filter((draft) => draft._id !== saved._id)]);
      updateWorkspace((previous) => {
        const nextEntries = { ...previous.entries };
        const latest = nextEntries[targetId];
        delete nextEntries[targetId];
        nextEntries[saved._id] = latest !== snapshot
          ? latest
          : { payload: draftPayload(saved), pending: false, updatedAt: saved.updatedAt };
        return {
          activeId: previous.activeId === targetId ? saved._id : previous.activeId,
          entries: nextEntries,
        };
      });
    } catch (err) {
      setDbError(err instanceof Error ? err.message : "Could not save to MongoDB");
    } finally {
      savingRequest.current = false;
      setSaving(false);
    }
  }

  function updateForm(patch: Partial<TaskDraftInput>) {
    const { activeId, entries } = current.current;
    const previous = activeId ? entries[activeId].payload : emptyDraft;
    const next = { ...previous, ...patch };
    if (patch.goal !== undefined && (!previous.title || previous.title === emptyDraft.title)) {
      const goal = patch.goal.trim();
      if (goal) next.title = goal.length > 56 ? `${goal.slice(0, 53)}...` : goal;
    }
    storeDraft(next);
  }

  function openDraftEditor() {
    setCustomDomainMode(null);
    setCustomAppMode(null);
    setActiveNav("Tasks");
    setActiveStep(3);
  }

  function handleCreateBlankDraft() {
    storeDraft(createEmptyDraftPayload(), newLocalId());
    openDraftEditor();
  }

  function handleDuplicateDraft(draft: TaskDraftDTO) {
    storeDraft({ ...draftPayload(draft), title: `${draft.title} (Copy)`, status: "draft" }, newLocalId());
    openDraftEditor();
  }

  async function handleDeleteDraft(id: string) {
    const isLocal = id.startsWith(localPrefix);
    if (savingRequest.current || (!isLocal && loadingDrafts)) return;
    if (!window.confirm("Delete this draft and its browser copy?")) return;
    savingRequest.current = true;
    setDeleting(true);
    try {
      if (!isLocal) {
        const res = await fetch(`/api/drafts/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Delete failed");
        }
        setDatabaseDrafts((prev) => prev.filter((draft) => draft._id !== id));
      }

      updateWorkspace((previous) => {
        const entries = { ...previous.entries };
        delete entries[id];
        return { activeId: previous.activeId === id ? null : previous.activeId, entries };
      });
    } catch (err) {
      setDbError(err instanceof Error ? err.message : "Failed to delete draft");
    } finally {
      savingRequest.current = false;
      setDeleting(false);
    }
  }

  function handleGeneratedOrImported(idea: TaskDraftInput, mode: "new" | "replace") {
    storeDraft(idea, mode === "new" ? newLocalId() : undefined);
    openDraftEditor();
  }

  function handleRunSubmitIdeaCheck() {
    const result = runLocalIdeaPreCheck(formState);
    const nextStatus: DraftStatus = result.passed ? "ready" : "draft";
    updateForm({ ideaCheckReport: result.report, status: nextStatus });
    setOpenIdeaCheckResult(true);
  }

  function handleClearIdeaFields() {
    storeDraft(createEmptyDraftPayload(formState.title || emptyDraft.title));
    setCustomDomainMode(null);
    setCustomAppMode(null);
  }

  async function handleSignOut() {
    try {
      const response = await fetch("/api/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Could not sign out.");
      window.location.reload();
    } catch {
      setDbError("Could not sign out. Try again.");
    }
  }

  async function handleCopyAllMarkdown() {
    const text = formatDraftAsMarkdown(formState);
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1600);
  }

  const navItems: { label: NavItem; icon: React.ReactNode }[] = [
    { label: "Project Guide", icon: <FileText className="h-4 w-4" /> },
    { label: "Announcements", icon: <Megaphone className="h-4 w-4" /> },
    { label: "Dashboards", icon: <LayoutGrid className="h-4 w-4" /> },
    { label: "My tasks", icon: <User className="h-4 w-4" /> },
    { label: "Weekly Leaderboard", icon: <Trophy className="h-4 w-4" /> },
    { label: "Tasks", icon: <Wrench className="h-4 w-4" /> },
  ];

  const steps = [
    { num: 1 as const, label: "Welcome to Project Dawn!" },
    { num: 2 as const, label: "Task Basics" },
    { num: 3 as const, label: "Create your idea" },
    { num: 4 as const, label: "Set up your tech" },
    { num: 5 as const, label: "Submit your task" },
  ];

  if (!storageReady) return <p className="p-6 text-sm">Loading drafts…</p>;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-[#1f2937]">
      {/* 1. LEFTMOST NAVIGATION SIDEBAR (exact match to screenshots) */}
      <aside className="flex w-[205px] shrink-0 flex-col justify-between border-r border-[#eceef2] bg-white select-none">
        <nav className="px-2 py-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = activeNav === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveNav(item.label)}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#f4f5f7] font-medium text-[#111827]"
                    : "text-[#4b5563] hover:bg-[#f9fafb] hover:text-[#111827]"
                }`}
              >
                <span className={isActive ? "text-[#1f2937]" : "text-[#6b7280]"}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile Row matching screenshot: NH [EXP] Nazmul H + plug icon */}
        <div className="flex items-center justify-between border-t border-[#f1f3f5] px-3 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5b4ff0] text-[10px] font-semibold text-white">
              NH
            </div>
            <span className="truncate text-[12px] font-medium text-[#374151]">
              [EXP] Nazmul H
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={saving || deleting}
            className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#4b5563] hover:text-[#5b4ff0] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* 2. MIDDLE COLLAPSIBLE PANEL (Instructions + Drafts & Quick Actions) */}
      <div className="relative flex shrink-0">
        {middlePanelOpen && (
          <aside className="flex w-[290px] flex-col border-r border-[#eceef2] bg-white overflow-y-auto px-3.5 py-4 space-y-4">
            {/* Instructions Card 1 (matches screenshot layout & phrasing) */}
            <div>
              <button
                type="button"
                onClick={() => setInst1Open((v) => !v)}
                className="mb-2 flex w-full items-center gap-1.5 text-[12.5px] font-semibold text-[#1f2937]"
              >
                {inst1Open ? (
                  <ChevronDown className="h-3.5 w-3.5 text-[#6b7280]" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-[#6b7280]" />
                )}
                <span>Instructions</span>
              </button>
              {inst1Open && (
                <div className="rounded-lg border border-[#eceef2] bg-white p-3.5">
                  {editingNotes ? (
                    <div className="space-y-2">
                      <textarea
                        rows={4}
                        value={formState.instructionsNotes}
                        onChange={(e) =>
                          updateForm({ instructionsNotes: e.target.value })
                        }
                        placeholder="Add personal recording or prompt notes..."
                        className="w-full rounded border border-[#e5e7eb] p-2 text-[12px] text-[#374151] focus:border-[#5b4ff0] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingNotes(false)}
                        className="rounded bg-[#5b4ff0] px-2.5 py-1 text-[11px] font-medium text-white"
                      >
                        Done
                      </button>
                    </div>
                  ) : formState.instructionsNotes.trim() ? (
                    <div
                      onClick={() => setEditingNotes(true)}
                      className="cursor-pointer whitespace-pre-wrap text-[12px] leading-relaxed text-[#4b5563]"
                    >
                      {formState.instructionsNotes}
                    </div>
                  ) : (
                    <div
                      onClick={() => setEditingNotes(true)}
                      title="Click to add custom notes"
                      className="cursor-pointer py-3 text-center text-[11.5px] leading-relaxed text-[#9ca3af] hover:text-[#6b7280]"
                    >
                      No instructions configured. Add content in the layout editor.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Second Card: Instructions / Drafts & Actions (matching screenshot card rhythm) */}
            <div>
              <button
                type="button"
                onClick={() => setInst2Open((v) => !v)}
                className="mb-2 flex w-full items-center justify-between text-[12.5px] font-semibold text-[#1f2937]"
              >
                <span className="flex items-center gap-1.5">
                  {inst2Open ? (
                    <ChevronDown className="h-3.5 w-3.5 text-[#6b7280]" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-[#6b7280]" />
                  )}
                  <span>Actions & Drafts</span>
                </span>
                <span className="text-[11px] font-normal text-[#6b7280]">
                  {databaseDrafts.length} in MongoDB
                </span>
              </button>

              {inst2Open && (
                <div className="rounded-lg border border-[#eceef2] bg-white p-3 space-y-3">
                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={handleCreateBlankDraft}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-2 py-1.5 text-[11.5px] font-medium text-[#374151] hover:bg-[#f9fafb]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New Draft</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGeneratorOpen(true)}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-[#5b4ff0] px-2 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#4c3fe2]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Generate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportOpen(true)}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-[#e5e7eb] bg-[#fafbfc] px-2 py-1.5 text-[11.5px] font-medium text-[#374151] hover:bg-gray-100"
                    >
                      <FileJson className="h-3.5 w-3.5" />
                      <span>Import JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyAllMarkdown}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-[#e5e7eb] bg-[#fafbfc] px-2 py-1.5 text-[11.5px] font-medium text-[#374151] hover:bg-gray-100"
                    >
                      {copiedAll ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy All</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* MongoDB Status indicator */}
                  {!dbConfigured ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] leading-relaxed text-amber-800">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Database className="h-3.5 w-3.5 shrink-0" />
                        <span>MongoDB connection not configured</span>
                      </div>
                      <p className="mt-1">
                        Set <code className="font-mono">MONGODB_URI</code> or <code className="font-mono">DATABASE_URL</code> in{" "}
                        <code className="font-mono">.env</code> to persist drafts in Atlas.
                      </p>
                    </div>
                  ) : dbError ? (
                    <div className="rounded-md border border-red-200 bg-red-50 p-2 text-[11px] text-red-700">
                      {dbError}
                    </div>
                  ) : null}

                  {/* Saved Drafts List */}
                  <div className="space-y-1 max-h-[320px] overflow-y-auto">
                    {loadingDrafts && displayedDrafts.length === 0 ? (
                      <p className="py-4 text-center text-[11.5px] text-[#9ca3af]">
                        Loading drafts...
                      </p>
                    ) : displayedDrafts.length === 0 ? (
                      <div className="py-4 text-center text-[11.5px] text-[#9ca3af]">
                        No instructions configured. Add content in the layout editor.
                      </div>
                    ) : (
                      displayedDrafts.map((d) => {
                        const active = d._id === activeDraftId;
                        const st = STATUS_META[d.status] ?? STATUS_META.draft;
                        return (
                          <div
                            key={d._id}
                            className={`group flex items-start justify-between gap-1.5 rounded-md border px-2.5 py-2 transition-colors ${
                              active
                                ? "border-[#5b4ff0]/40 bg-indigo-50/50"
                                : "border-transparent hover:border-[#eceef2] hover:bg-[#fafbfc]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                selectDraftObject(d);
                                setActiveNav("Tasks");
                                setActiveStep(3);
                              }}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="truncate text-[12px] font-medium text-[#111827]">
                                {d.title || "Untitled Idea Draft"}
                                {workspace.entries[d._id]?.pending && (
                                  <span className="ml-1 text-[10px] font-normal text-[#6b7280]">Browser changes</span>
                                )}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${st.bg} ${st.text}`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                                  {st.label}
                                </span>
                                {d.mainApp && (
                                  <span className="truncate text-[10.5px] text-[#6b7280]">
                                    {d.mainApp}
                                  </span>
                                )}
                              </div>
                            </button>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => handleDuplicateDraft(d)}
                                title="Duplicate draft"
                                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                              >
                                <CopyPlus className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDraft(d._id)}
                                disabled={saving || deleting}
                                title="Delete draft"
                                className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Middle-panel toggle button matching screenshot */}
        <button
          type="button"
          onClick={() => setMiddlePanelOpen((v) => !v)}
          title={middlePanelOpen ? "Collapse panel" : "Expand panel"}
          className="absolute -right-3 top-1/2 z-20 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded border border-[#e5e7eb] bg-white text-[#6b7280] shadow-xs hover:text-[#111827]"
        >
          {middlePanelOpen ? (
            <PanelLeftClose className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftOpen className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* 3. MAIN RIGHT CONTENT AREA */}
      <main className="relative flex min-w-0 flex-1 flex-col bg-white">
        {activeNav !== "Tasks" ? (
          <div className="flex-1 overflow-y-auto">
            <SidebarSectionView
              section={activeNav}
              drafts={displayedDrafts}
              activeDraftId={activeDraftId}
              onSelectDraft={(d) => {
                selectDraftObject(d);
                setActiveNav("Tasks");
                setActiveStep(3);
              }}
              onCreateNew={handleCreateBlankDraft}
              onOpenGenerator={() => setGeneratorOpen(true)}
              onDeleteDraft={handleDeleteDraft}
            />
          </div>
        ) : (
          <>
            {/* TOP STEPPER BAR (exact match to screenshots) */}
            <header className="shrink-0 border-b border-[#f0f2f5] bg-white px-6 py-3">
              <div className="mx-auto flex max-w-[980px] flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 items-center justify-center gap-2 overflow-x-auto">
                  {steps.map((s, idx) => {
                    const active = activeStep === s.num;
                    return (
                      <div key={s.num} className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveStep(s.num)}
                          className="flex items-center gap-2 text-[12px] transition-colors"
                        >
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                              active
                                ? "bg-[#5046e5] text-white"
                                : "border border-[#d1d5db] bg-white text-[#9ca3af]"
                            }`}
                          >
                            {s.num}
                          </span>
                          <span
                            className={
                              active
                                ? "font-medium text-[#111827]"
                                : "text-[#9ca3af] hover:text-[#4b5563]"
                            }
                          >
                            {s.label}
                          </span>
                        </button>
                        {idx < steps.length - 1 && (
                          <span className="h-px w-6 bg-[#e5e7eb]" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Subtle save/actions bar on top right */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span role="status" className="mr-1 text-[11px] text-[#6b7280]">
                    {saving
                      ? "Saving to MongoDB…"
                      : storageStatus === "unavailable"
                        ? "Browser autosave unavailable"
                        : activeDraft?.pending
                          ? "Autosaved in browser"
                          : activeDraft
                            ? "Saved to MongoDB"
                            : "Browser autosave on"}
                  </span>
                  <button
                    type="button"
                    onClick={persistDraft}
                    disabled={saving || deleting || loadingDrafts || !dbConfigured}
                    title={
                      dbConfigured
                        ? "Save draft to MongoDB"
                        : "Configure MongoDB in .env to save"
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Save className="h-3 w-3" />
                    <span>Save to MongoDB</span>
                  </button>
                </div>
              </div>
            </header>

            {/* MAIN SCROLLABLE FORM CONTAINER */}
            <div className="flex-1 overflow-y-auto">
              <div className={`mx-auto py-6 pb-20 ${activeStep === 4 ? "max-w-[980px] px-4 sm:px-8" : "max-w-[780px] px-8"}`}>
                {activeStep !== 3 ? (
                  <OtherStepperView
                    step={activeStep}
                    draft={formState}
                    onChange={updateForm}
                    onGoToStep3={() => setActiveStep(3)}
                  />
                ) : (
                  <div className="space-y-6">
                    {/* STEP 3 INTRO & GUIDE */}
                    <section className="space-y-3">
                      <AccordionHeader
                        title="Create your idea"
                        open={openCreateIdea}
                        onToggle={() => setOpenCreateIdea((v) => !v)}
                        size="lg"
                      />
                      {openCreateIdea && (
                        <div className="pl-5 space-y-4">
                          <p className="text-[12px] leading-relaxed text-[#6b7280]">
                            In this section, you will outline your proposed idea for the recording you will submit. Please click on &quot;Start idea&quot; button under Actions in your left sidebar as you begin working on this section.
                          </p>

                          {/* Goal of your Idea */}
                          <div className="space-y-3">
                            <AccordionHeader
                              title="Goal of your Idea"
                              open={openGoalOfIdea}
                              onToggle={() => setOpenGoalOfIdea((v) => !v)}
                              size="sm"
                            />
                            {openGoalOfIdea && (
                              <div className="pl-5 space-y-3 text-[11.5px] leading-relaxed text-[#4b5563]">
                                <p>
                                  <strong className="font-semibold text-[#1f2937]">
                                    Before you start:
                                  </strong>{" "}
                                  check the{" "}
                                  <span className="underline decoration-[#9ca3af] underline-offset-2 font-medium text-[#1f2937]">
                                    Priority App List
                                  </span>
                                  . Your main app has to be on it, so pick an idea that fits a listed app.
                                </p>
                                <p>
                                  <strong className="font-semibold text-[#1f2937]">
                                    Your goal:
                                  </strong>{" "}
                                  describe a realistic piece of expert work, clear enough that a reviewer can picture every phase before you record. Remember: your idea also needs to show complexity.
                                </p>

                                {/* Do / Don't Rubric Table matching screenshot */}
                                <div className="overflow-hidden border-y border-[#e5e7eb]">
                                  <table className="w-full text-left text-[11px]">
                                    <thead className="border-b border-[#e5e7eb] text-[#6b7280]">
                                      <tr>
                                        <th className="py-2 pr-3 font-medium w-28">
                                          Part of an idea
                                        </th>
                                        <th className="py-2 px-3 font-medium">Do</th>
                                        <th className="py-2 pl-3 font-medium">Don&apos;t</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f1f3f5]">
                                      {IDEA_RUBRIC_ROWS.map((row) => (
                                        <tr key={row.part} className="align-top">
                                          <td className="py-2.5 pr-3 font-medium text-[#374151]">
                                            {row.part}
                                          </td>
                                          <td className="py-2.5 px-3 text-[#4b5563]">
                                            {row.doText}
                                          </td>
                                          <td className="py-2.5 pl-3 text-[#4b5563]">
                                            {row.dontText}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                <p>
                                  <strong className="font-semibold text-[#1f2937]">
                                    What happens next:
                                  </strong>{" "}
                                  an automatic Idea Check reads your answers, then a reviewer approves your idea before you record. Your recording must start from the input files your idea describes and do the work your idea describes.
                                </p>

                                <div className="space-y-1">
                                  <p className="font-semibold text-[#1f2937]">
                                    Want to change your idea?
                                  </p>
                                  <ul className="list-disc pl-5 space-y-1 text-[#6b7280]">
                                    <li>
                                      Do not start a new task. Replace your answers on this task in Describe idea, Describe Apps, Select Chain, and Describe Expertise and workflow with your new idea, then submit it for review again.
                                    </li>
                                    <li>
                                      To clear all your idea answers at once, click the &apos;Clear idea fields - Start over with new idea&apos; button in the &quot;Start over with a new idea&quot; card, just above Submit your idea. This cannot be undone.
                                    </li>
                                  </ul>
                                </div>

                                <p className="text-[#6b7280]">
                                  Need help with ideas? Tag Maven in{" "}
                                  <span className="underline">#dawn-ideation</span>. Full rules are in the{" "}
                                  <span className="underline">Writer Handbook</span>. Please see{" "}
                                  <span className="underline">domain-specific guidance</span> here.
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Design for Complexity */}
                          <div>
                            <AccordionHeader
                              title="Design for Complexity"
                              open={openComplexity}
                              onToggle={() => setOpenComplexity((v) => !v)}
                              size="sm"
                            />
                            {openComplexity && (
                              <div className="pl-5 pt-2 text-[12px] leading-relaxed text-[#4b5563] space-y-1.5">
                                <p>
                                  Complexity comes from multi-phase dependencies, competing real-world constraints, judgment calls with trade-offs, and substantive transformation of messy starting files — not from opening more apps.
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Plan your Idea as a Chain of Tasks */}
                          <div>
                            <AccordionHeader
                              title="Plan your Idea as a Chain of Tasks"
                              open={openChainGuide}
                              onToggle={() => setOpenChainGuide((v) => !v)}
                              size="sm"
                            />
                            {openChainGuide && (
                              <div className="pl-5 pt-2 text-[12px] leading-relaxed text-[#4b5563] space-y-1.5">
                                <p>
                                  Start a chain from messy/incomplete existing work, or continue a chain by linking a prior approved Dawn task and explaining how this task goes deeper.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </section>

                    {/* SECTION: DESCRIBE IDEA */}
                    <section className="space-y-4 border-t border-[#f3f4f6] pt-4">
                      <AccordionHeader
                        title="Describe idea"
                        pin
                        open={openDescribeIdea}
                        onToggle={() => setOpenDescribeIdea((v) => !v)}
                      />
                      {openDescribeIdea && (
                        <div className="pl-5 space-y-4">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Please answer every field below.
                          </p>

                          {/* Domain* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Domain<span className="ml-0.5">*</span>
                              </label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setCustomDomainMode(!showCustomDomain)}
                                  className="text-[11px] text-[#5b4ff0] hover:underline"
                                >
                                  {showCustomDomain ? "Use list" : "Custom domain"}
                                </button>
                                <CopyButton value={formState.domain} />
                              </div>
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              The professional field this task comes from.
                            </p>
                            {showCustomDomain ? (
                              <input
                                type="text"
                                value={formState.domain}
                                onChange={(e) => updateForm({ domain: e.target.value })}
                                placeholder="Enter domain..."
                                className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                              />
                            ) : (
                              <select
                                value={formState.domain}
                                onChange={(e) => updateForm({ domain: e.target.value })}
                                className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                              >
                                <option value="">Select a domain...</option>
                                {DOMAIN_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          {/* Goal* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Goal<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.goal} />
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              One or two sentences: what you will produce, for whom, and what it must achieve. You will paste this into TaskRecorder and the Metadata.rtf Request. A good example write-up: &quot;I will amend an existing bathroom floor plan to design a disability-friendly level-access shower adaptation for a client with dementia. The plan will show the proposed shower area, toilet, wash hand basin, heating, ventilation and lighting, with key dimensions and spacing, and I will produce a PDF at 1:25 suitable for client review.&quot;
                            </p>
                            <textarea
                              rows={4}
                              value={formState.goal}
                              onChange={(e) => updateForm({ goal: e.target.value })}
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </section>

                    {/* SECTION: DESCRIBE APPS */}
                    <section className="space-y-4 border-t border-[#f3f4f6] pt-4">
                      <AccordionHeader
                        title="Describe Apps"
                        pin
                        open={openDescribeApps}
                        onToggle={() => setOpenDescribeApps((v) => !v)}
                      />
                      {openDescribeApps && (
                        <div className="pl-5 space-y-4">
                          <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                            Please answer every field below. Your main app must be on the{" "}
                            <span className="underline">Priority App List</span>. Check it first, and suggest any missing apps at the bottom of this card.
                          </p>

                          {/* Main app* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Main app<span className="ml-0.5">*</span>
                              </label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setCustomAppMode(!showCustomApp)}
                                  className="text-[11px] text-[#5b4ff0] hover:underline"
                                >
                                  {showCustomApp ? "Use list" : "Custom app"}
                                </button>
                                <CopyButton value={formState.mainApp} />
                              </div>
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              The app where you will spend the most actions and screen time. Most of your recording must happen in this app; if another app takes up more of the video, the task is sent back. It must be on the{" "}
                              <span className="underline font-medium">priority apps list</span>. Databases on the list (for example SEC EDGAR or PubChem) can&apos;t be your main app; use them alongside a priority app. Not listed? Suggest it in Suggest an app below.
                            </p>
                            {showCustomApp ? (
                              <input
                                type="text"
                                value={formState.mainApp}
                                onChange={(e) => updateForm({ mainApp: e.target.value })}
                                placeholder="Enter main app..."
                                className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                              />
                            ) : (
                              <select
                                value={formState.mainApp}
                                onChange={(e) => updateForm({ mainApp: e.target.value })}
                                className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                              >
                                <option value="">Select main app...</option>
                                {PRIORITY_APP_OPTIONS.map((app) => (
                                  <option key={app} value={app}>
                                    {app}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          {/* Supporting apps */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Supporting apps
                              </label>
                              <CopyButton value={formState.supportingApps} />
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              Type any other apps you&apos;ll use alongside your main app, separated by commas. Supporting apps must also allow commercial and AI-training use: don&apos;t use apps whose license or terms forbid using them or their output for commercial or AI-training purposes.
                            </p>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              NOTE: We&apos;ve noticed recording issues when writers use Excel with TaskRecorder. We recommend Google Sheets or Excel in a browser instead.
                            </p>
                            <textarea
                              rows={3}
                              value={formState.supportingApps}
                              onChange={(e) =>
                                updateForm({ supportingApps: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Suggest an app (optional) */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Suggest an app (optional)
                              </label>
                              <CopyButton value={formState.suggestApp} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              Not on the <span className="underline font-medium">Priority App List</span>? Type the apps you&apos;d like added, separated by commas. Your main app above still has to come from the current list.
                            </p>
                            <input
                              type="text"
                              value={formState.suggestApp}
                              onChange={(e) => updateForm({ suggestApp: e.target.value })}
                              placeholder="e.g. Waves SuperRack, Midas M32 Edit"
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Why is this app relevant or important for your domain? (optional) */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Why is this app relevant or important for your domain? (optional)
                              </label>
                              <CopyButton value={formState.appRelevance} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              The more detail the better: we get new apps approved regularly. Say what professionals in your field use it for and what workflow you&apos;d record in it.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.appRelevance}
                              onChange={(e) =>
                                updateForm({ appRelevance: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </section>

                    {/* SECTION: SELECT CHAIN */}
                    <section className="space-y-4 border-t border-[#f3f4f6] pt-4">
                      <AccordionHeader
                        title="Select Chain"
                        pin
                        open={openSelectChain}
                        onToggle={() => setOpenSelectChain((v) => !v)}
                      />
                      {openSelectChain && (
                        <div className="pl-5 space-y-4">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Please answer every field below. For guidance on Chain Selection please refer the Writer Handbook.
                          </p>

                          {/* Chain* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Chain<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.chainType} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              Every task builds on existing work. Start a new chain from existing work you bring, or continue a chain from one of your own earlier Dawn tasks.
                            </p>
                            <select
                              value={formState.chainType}
                              onChange={(e) => updateForm({ chainType: e.target.value })}
                              className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            >
                              {CHAIN_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>

                          {formState.chainType === "Continue a chain" && (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label className="text-[13px] font-semibold text-[#1f2937]">
                                  Parent task Studio link
                                </label>
                                <CopyButton value={formState.parentTaskLink} />
                              </div>
                              <input
                                type="text"
                                value={formState.parentTaskLink}
                                onChange={(e) =>
                                  updateForm({ parentTaskLink: e.target.value })
                                }
                                placeholder="Paste your parent task's Studio link..."
                                className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                              />
                            </div>
                          )}

                          {/* Starting input* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Starting input<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.startingInput} />
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              What existing work do you start from, and why is it the right starting point? It can be your own earlier work, a project already underway, starting files you prepared before recording (AI-started is fine), or an Odin task&apos;s final output. Upload it as your input files (input 1, input 2 and so on). Remove personal or confidential information. Messy, unfinished work is best. If you start from a clean, finished deliverable, say how you&apos;ll change or build on it in a complex way.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.startingInput}
                              onChange={(e) =>
                                updateForm({ startingInput: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Chain vision* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Chain vision<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.chainVision} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              In general terms, what tasks could follow this one or branch off it? No specifics needed.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.chainVision}
                              onChange={(e) =>
                                updateForm({ chainVision: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </section>

                    {/* SECTION: DESCRIBE EXPERTISE AND WORKFLOW */}
                    <section className="space-y-4 border-t border-[#f3f4f6] pt-4">
                      <AccordionHeader
                        title="Describe Expertise and workflow"
                        pin
                        open={openExpertiseWorkflow}
                        onToggle={() => setOpenExpertiseWorkflow((v) => !v)}
                      />
                      {openExpertiseWorkflow && (
                        <div className="pl-5 space-y-5">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Please answer every field below.
                          </p>

                          {/* Expertise 1 of 3: What* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Expertise 1 of 3: What<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.expertiseWhat} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              Which actions, techniques in your software, or decisions need multiple years of experience within your domain? Your recording must show everything you name here, on camera.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.expertiseWhat}
                              onChange={(e) =>
                                updateForm({ expertiseWhat: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Expertise 2 of 3: Why* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Expertise 2 of 3: Why<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.expertiseWhy} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              Why do they take years of experience, not just that they do?
                            </p>
                            <textarea
                              rows={4}
                              value={formState.expertiseWhy}
                              onChange={(e) =>
                                updateForm({ expertiseWhy: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Expertise 3 of 3: Novice* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Expertise 3 of 3: Novice<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.expertiseNovice} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              How would someone without that experience fail, and why wouldn&apos;t you?
                            </p>
                            <textarea
                              rows={4}
                              value={formState.expertiseNovice}
                              onChange={(e) =>
                                updateForm({ expertiseNovice: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Anticipated judgment calls* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Anticipated judgment calls<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.anticipatedJudgmentCalls} />
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[#6b7280]">
                              Before you record, list at least 3 judgment calls you expect to make. For each, say what you will need to decide, what options or trade-offs you will weigh, and why it takes years of experience. If a later call depends on how an earlier one turns out, say what it depends on. After recording, you will list the judgment calls you actually made.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.anticipatedJudgmentCalls}
                              onChange={(e) =>
                                updateForm({
                                  anticipatedJudgmentCalls: e.target.value,
                                })
                              }
                              placeholder={"1. ...\n2. ...\n3. ..."}
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Workflow 1 of 4: Phases* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Workflow 1 of 4: Phases<span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.workflowPhases} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              What are the main phases of your task, and how does each later phase build on what an earlier one produced or found? Your recording must follow the phases you describe.
                            </p>
                            <textarea
                              rows={4}
                              value={formState.workflowPhases}
                              onChange={(e) =>
                                updateForm({ workflowPhases: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Workflow 2 of 4: Rising complexity* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Workflow 2 of 4: Rising complexity
                                <span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.workflowComplexity} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              How does the work get more complex as you move through the phases?
                            </p>
                            <textarea
                              rows={4}
                              value={formState.workflowComplexity}
                              onChange={(e) =>
                                updateForm({ workflowComplexity: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Workflow 3 of 4: Constraints and decisions* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Workflow 3 of 4: Constraints and decisions
                                <span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.workflowConstraints} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              Which real constraints (for example a standard, tolerance, regulation, deadline, budget or stakeholder rule) shape your decisions, and which key decisions do you expect them to affect?
                            </p>
                            <textarea
                              rows={4}
                              value={formState.workflowConstraints}
                              onChange={(e) =>
                                updateForm({ workflowConstraints: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Workflow 4 of 4: Changes to your files* */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[13px] font-semibold text-[#1f2937]">
                                Workflow 4 of 4: Changes to your files
                                <span className="ml-0.5">*</span>
                              </label>
                              <CopyButton value={formState.workflowFileChanges} />
                            </div>
                            <p className="text-[11.5px] text-[#6b7280]">
                              How will your work materially change your input files?
                            </p>
                            <textarea
                              rows={4}
                              value={formState.workflowFileChanges}
                              onChange={(e) =>
                                updateForm({ workflowFileChanges: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2.5 text-[13px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>

                          {/* Your input files* */}
                          <FileListField
                            label="Your input files"
                            required
                            prefix="input"
                            helperText="Add one row for every file you will start from. In Deliverables.zip, name each one input 1, input 2 and so on, matching the number and file type you list here."
                            items={formState.inputFiles}
                            onChange={(items) => updateForm({ inputFiles: items })}
                          />

                          {/* Your final output files* */}
                          <FileListField
                            label="Your final output files"
                            required
                            prefix="final output"
                            helperText="Add one row for every finished file you will produce. In Deliverables.zip, name each one final output 1, final output 2 and so on, matching the number and file type you list here."
                            items={formState.finalOutputFiles}
                            onChange={(items) =>
                              updateForm({ finalOutputFiles: items })
                            }
                          />

                          {/* SUBMIT YOUR IDEA BLOCK (matches Image 1 exactly) */}
                          <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-2">
                              <PinIcon />
                              <h3 className="text-[13.5px] font-semibold text-[#111827]">
                                Submit your idea
                              </h3>
                            </div>

                            <div className="space-y-2.5 text-[11.5px] leading-relaxed text-[#6b7280]">
                              <p>
                                When every field above is filled in, click &quot;Submit idea&quot; under &quot;Actions&quot; in the left sidebar. This also starts the automatic Idea Check.
                              </p>
                              <div className="space-y-0.5">
                                <p>
                                  - Idea Check (about 1 minute): checks your idea against the criteria above and against other submissions. The result appears in &quot;Idea check result&quot; below. Refresh if you don&apos;t see it.
                                </p>
                                <p>
                                  - Sent back: you&apos;ll also get a Slack reminder if your idea is sent back. Fix what the result says and submit again. If you think the check got it wrong, click &quot;Escalate to human&quot; button. A reviewer will look at it.
                                </p>
                                <p>
                                  - Passed: your idea goes to a reviewer. Please don&apos;t start recording until the reviewer approves it and your task moves to &quot;In Progress&quot; as your task status.
                                </p>
                              </div>

                              <div className="space-y-0.5 pt-1">
                                <p>Want to change your idea?</p>
                                <p>
                                  - Do not start a new task. Replace your answers on this task in Describe idea, Describe Apps, Select Chain, and Describe Expertise and workflow with your new idea, then submit it for review again.
                                </p>
                                <p>
                                  - To clear all your idea answers at once, click the &apos;Clear idea fields - Start over with new idea&apos; button in the &quot;Start over with a new idea&quot; card, just above Submit your idea. This cannot be undone.
                                </p>
                              </div>

                              <p className="pt-1">
                                Ideas that duplicate existing work or are clearly outside the guidelines may be closed automatically.
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={handleRunSubmitIdeaCheck}
                                className="rounded-md bg-[#7c78f5] px-4 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#645ff0]"
                              >
                                Submit idea
                              </button>
                              <button
                                type="button"
                                onClick={handleClearIdeaFields}
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 text-[12px] font-medium text-[#4b5563] hover:bg-gray-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Clear idea fields - Start over with new idea</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </section>

                    {/* SECTION: IDEA CHECK RESULT */}
                    <section className="space-y-3 border-t border-[#f3f4f6] pt-4">
                      <AccordionHeader
                        title="Idea check result"
                        open={openIdeaCheckResult}
                        onToggle={() => setOpenIdeaCheckResult((v) => !v)}
                      />
                      {openIdeaCheckResult && (
                        <div className="pl-5 space-y-2.5">
                          <p className="text-[11.5px] text-[#6b7280]">
                            The automatic check usually takes about a minute; refresh the page to see the result. Passing the automatic check is not an approval: a reviewer approves your idea before you record.
                          </p>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="block text-[13px] font-semibold text-[#1f2937]">
                                Idea check report
                              </label>
                              <CopyButton value={formState.ideaCheckReport} />
                            </div>
                            <textarea
                              rows={5}
                              value={formState.ideaCheckReport}
                              onChange={(e) =>
                                updateForm({ ideaCheckReport: e.target.value })
                              }
                              className="w-full rounded-md border border-[#e5e7eb] bg-[#fcfcfd] px-3 py-2.5 text-[12.5px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </section>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Right-edge floating collapse handle matching screenshots */}
        <button
          type="button"
          onClick={() => setRightPreviewOpen((v) => !v)}
          title="Toggle Quick Copy Drawer"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded border border-[#e5e7eb] bg-white text-[#6b7280] shadow-xs hover:text-[#111827]"
        >
          <PanelRight className="h-3.5 w-3.5" />
        </button>
      </main>

      {/* Optional Right Quick-Copy Drawer (only visible when user clicks right handle) */}
      {rightPreviewOpen && (
        <aside className="w-[310px] shrink-0 border-l border-[#eceef2] bg-[#fafbfc] flex flex-col">
          <div className="flex items-center justify-between border-b border-[#eceef2] bg-white px-4 py-3">
            <span className="text-[12.5px] font-semibold text-[#111827]">
              Quick Copy & Export
            </span>
            <button
              type="button"
              onClick={() => setRightPreviewOpen(false)}
              className="text-[11px] text-[#6b7280] hover:text-[#111827]"
            >
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-[12px]">
            <button
              type="button"
              onClick={handleCopyAllMarkdown}
              className="w-full rounded-md bg-[#5b4ff0] px-3 py-2 font-medium text-white hover:bg-[#4c3fe2]"
            >
              {copiedAll ? "Copied Full Markdown!" : "Copy All Fields (Markdown)"}
            </button>

            <div className="space-y-1.5 pt-2">
              {[
                { label: "Domain", value: formState.domain },
                { label: "Goal", value: formState.goal },
                { label: "Main app", value: formState.mainApp },
                { label: "Supporting apps", value: formState.supportingApps },
                { label: "Starting input", value: formState.startingInput },
                { label: "Chain vision", value: formState.chainVision },
                { label: "Expertise 1 (What)", value: formState.expertiseWhat },
                { label: "Expertise 2 (Why)", value: formState.expertiseWhy },
                { label: "Expertise 3 (Novice)", value: formState.expertiseNovice },
                { label: "Judgment calls", value: formState.anticipatedJudgmentCalls },
                { label: "Workflow 1 (Phases)", value: formState.workflowPhases },
                { label: "Workflow 2 (Complexity)", value: formState.workflowComplexity },
                { label: "Workflow 3 (Constraints)", value: formState.workflowConstraints },
                { label: "Workflow 4 (File changes)", value: formState.workflowFileChanges },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded border border-[#eceef2] bg-white px-2.5 py-1.5"
                >
                  <span className="truncate text-[11.5px] text-[#374151]">
                    {item.label}
                  </span>
                  <CopyButton value={item.value} />
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* Modals */}
      <GenerateIdeaModal
        storageKey={storageKey}
        open={generatorOpen}
        onClose={() => setGeneratorOpen(false)}
        onGenerated={handleGeneratedOrImported}
      />

      <JsonImportModal
        storageKey={storageKey}
        open={importOpen}
        onClose={() => setImportOpen(false)}
        currentDraft={formState}
        onImport={handleGeneratedOrImported}
      />
    </div>
  );
}
