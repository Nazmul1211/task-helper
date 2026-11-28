import type { TaskDraftInput } from "@/lib/constants";

export function formatDraftAsMarkdown(draft: TaskDraftInput): string {
  const inputRows =
    draft.inputFiles.length > 0
      ? draft.inputFiles
          .map(
            (f, i) =>
              `- ${f.name || `input ${i + 1}`} (${f.fileType || "file"}): ${f.description}`
          )
          .join("\n")
      : "- (none)";

  const outputRows =
    draft.finalOutputFiles.length > 0
      ? draft.finalOutputFiles
          .map(
            (f, i) =>
              `- ${f.name || `final output ${i + 1}`} (${f.fileType || "file"}): ${f.description}`
          )
          .join("\n")
      : "- (none)";

  return [
    `# ${draft.title || "Project Dawn Idea Draft"}`,
    "",
    `## Describe idea`,
    `**Domain:** ${draft.domain}`,
    `**Goal:**\n${draft.goal}`,
    "",
    `## Describe Apps`,
    `**Main app:** ${draft.mainApp}`,
    `**Supporting apps:** ${draft.supportingApps}`,
    draft.suggestApp ? `**Suggest an app:** ${draft.suggestApp}` : "",
    draft.appRelevance ? `**Why is this app relevant or important for your domain?:**\n${draft.appRelevance}` : "",
    "",
    `## Select Chain`,
    `**Chain:** ${draft.chainType}`,
    draft.parentTaskLink ? `**Parent task Studio link:** ${draft.parentTaskLink}` : "",
    `**Starting input:**\n${draft.startingInput}`,
    `**Chain vision:**\n${draft.chainVision}`,
    "",
    `## Describe Expertise and workflow`,
    `**Expertise 1 of 3: What:**\n${draft.expertiseWhat}`,
    "",
    `**Expertise 2 of 3: Why:**\n${draft.expertiseWhy}`,
    "",
    `**Expertise 3 of 3: Novice:**\n${draft.expertiseNovice}`,
    "",
    `**Anticipated judgment calls:**\n${draft.anticipatedJudgmentCalls}`,
    "",
    `**Workflow 1 of 4: Phases:**\n${draft.workflowPhases}`,
    "",
    `**Workflow 2 of 4: Rising complexity:**\n${draft.workflowComplexity}`,
    "",
    `**Workflow 3 of 4: Constraints and decisions:**\n${draft.workflowConstraints}`,
    "",
    `**Workflow 4 of 4: Changes to your files:**\n${draft.workflowFileChanges}`,
    "",
    `**Your input files:**\n${inputRows}`,
    "",
    `**Your final output files:**\n${outputRows}`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}
