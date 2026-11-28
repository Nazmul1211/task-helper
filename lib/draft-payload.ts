import { createEmptyDraftPayload, type TaskDraftInput } from "@/lib/constants";

export function draftFields(body: unknown): Partial<TaskDraftInput> {
  if (!body || typeof body !== "object") return {};
  const record = body as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(createEmptyDraftPayload())
      .filter((key) => Object.hasOwn(record, key))
      .map((key) => [key, record[key]])
  );
}

export function draftTitle({ title, goal }: Partial<TaskDraftInput>) {
  return (
    (typeof title === "string" && title.trim()) ||
    (typeof goal === "string" && goal.trim().slice(0, 60)) ||
    "Untitled Idea Draft"
  );
}
