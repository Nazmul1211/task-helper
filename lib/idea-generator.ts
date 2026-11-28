import type { TaskDraftInput, FileItem } from "@/lib/constants";
import { createEmptyDraftPayload } from "@/lib/constants";

export interface GenerateIdeaParams {
  domain: string;
  mainApp: string;
  supportingApps?: string;
  topic?: string;
  chainType?: string;
  parentTaskLink?: string;
}

interface DomainTemplate {
  startingInput: string;
  chainVision: string;
  appRelevance: string;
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
  defaultGoal: (mainApp: string, supporting: string, topic: string) => string;
}

function cleanList(val?: string): string[] {
  if (!val) return [];
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function generateStructuredIdea(params: GenerateIdeaParams): TaskDraftInput {
  const domain =
    params.domain.trim() ||
    "Software Engineering (Brownfield Repos, CI/CD, Cloud & Infra)";
  const mainApp = params.mainApp.trim() || "Cursor";
  const supportingList = cleanList(params.supportingApps);
  const supportingApps = supportingList.join(", ");
  const topic =
    params.topic?.trim() ||
    "Multi-service schema migration drift, API contract repair, and production deployment verification";
  const chainType = params.chainType?.trim() || "Start of a chain";
  const parentTaskLink = params.parentTaskLink?.trim() || "";

  const isSoftware =
    domain.toLowerCase().includes("software") ||
    mainApp === "Cursor" ||
    mainApp === "VS Code";
  const isData =
    domain.toLowerCase().includes("data") ||
    domain.toLowerCase().includes("finance") ||
    mainApp === "Google Sheets" ||
    mainApp === "Excel (Browser)" ||
    mainApp === "RStudio" ||
    mainApp === "JupyterLab";
  const isDesign =
    domain.toLowerCase().includes("design") ||
    domain.toLowerCase().includes("architecture") ||
    domain.toLowerCase().includes("3d") ||
    mainApp === "Figma" ||
    mainApp === "AutoCAD" ||
    mainApp === "Revit" ||
    mainApp === "Blender";

  let tpl: DomainTemplate;

  if (isSoftware) {
    tpl = {
      defaultGoal: (app, supp, t) =>
        `I will resolve ${t} in an existing brownfield repository using ${app}${supp ? ` alongside ${supp}` : ""} without breaking backward compatibility for active consumers. I will deliver refactored source modules, verified migration/configuration scripts, and a reproducible test and validation report confirming all acceptance checks pass.`,
      appRelevance: [
        `${mainApp}: Navigate multi-file dependencies, trace runtime call paths, refactor domain logic, and run targeted verification suites.`,
        ...supportingList.map(
          (app) =>
            `${app}: Inspect environment state, validate live outputs/contracts, and verify end-to-end integration behavior.`
        ),
      ].join("\n"),
      startingInput: `I will start from an existing multi-module brownfield codebase related to "${topic}" containing legacy configuration files, partially written migration/integration scripts, unindexed query paths, and failing edge-case tests. All personal or confidential credentials have been scrubbed and replaced with local non-production fixtures.`,
      chainVision: `Follow-up tasks in this chain can extend into observability instrumentation (structured tracing and SLO alerting), load/concurrency stress benchmarking under realistic traffic spikes, or automated CI/CD rollback guardrails.`,
      expertiseWhat: `Tracing cross-boundary state mutations across modules in ${mainApp}, diagnosing subtle race conditions or contract mismatches rather than patching surface symptoms, designing backward-compatible migrations/refactors, and validating edge-case invariants with targeted tests.`,
      expertiseWhy: `Brownfield systems encode implicit invariants across schemas, runtime configs, and callers. Knowing which abstraction boundary to preserve, which side effects are safe to reorder, and how to sequence changes without causing cascading regressions requires years of production incident and architecture experience.`,
      expertiseNovice: `A novice would apply a quick localized fix that silences the immediate error while introducing silent data corruption, breaking existing API consumers, or creating N+1 performance regressions. I will systematically map callers, enforce type/schema contracts end-to-end, and verify both happy-path and failure-path behavior.`,
      anticipatedJudgmentCalls: [
        `1. Backward compatibility vs. clean schema/API redesign: Decide whether to introduce an adapter/expand-and-contract migration or refactor callers in lockstep, weighing deployment safety against long-term maintainability.`,
        `2. Refactoring scope vs. regression risk: Determine which tightly coupled legacy helpers must be extracted now versus left behind a strict interface boundary, depending on what call-site analysis reveals in Phase 1.`,
        `3. Error-handling & fallback strategy: Choose between failing fast with explicit validation errors or degrading gracefully with bounded retries, depending on how downstream consumers handle partial failures discovered in Phase 2.`,
      ].join("\n"),
      workflowPhases: [
        `Phase 1 (Audit & Root-Cause Mapping): Open the starting repository in ${mainApp}, reproduce the baseline failures, trace data flow across affected modules, and document every broken assumption.`,
        `Phase 2 (Contract & Architecture Repair): Using the dependency map from Phase 1, update core schemas, domain services, and configuration boundaries in ${mainApp} while preserving backward compatibility.`,
        `Phase 3 (Integration & Edge-Case Hardening): Build on Phase 2 changes to fix remaining edge cases, align error handling, and verify contracts${supportingApps ? ` using ${supportingApps}` : ""}.`,
        `Phase 4 (Final Verification & Deliverable Packaging): Run full regression checks, confirm clean build/lint status, and compile the final output artifacts.`,
      ].join("\n"),
      workflowComplexity: `Phase 1 starts with static inspection and reproducing known failures; Phase 2 introduces multi-file architectural dependencies where changing one contract affects several downstream callers; Phase 3 handles concurrency, partial-failure, and boundary edge cases; Phase 4 requires validating the entire integrated system against strict non-regression constraints.`,
      workflowConstraints: `Strict backward compatibility for existing consumers, zero exposure of sensitive credentials, deterministic repeatable test execution, and keeping the main codebase clean and buildable without workarounds.`,
      workflowFileChanges: `Input configuration, schema, and source modules will be substantially restructured: broken state transitions will be replaced with validated handlers, missing constraints/indexes will be added, new regression tests will be written, and final verification logs/artifacts will be produced.`,
      inputFiles: [
        {
          name: "input 1",
          fileType: ".zip",
          description: "Brownfield starter repository containing existing modules, configs, and failing baseline tests",
        },
        {
          name: "input 2",
          fileType: ".sql / .json",
          description: "Non-production seed dataset and schema/fixture baseline",
        },
      ],
      finalOutputFiles: [
        {
          name: "final output 1",
          fileType: ".zip",
          description: "Updated repository with refactored implementation, migrations, and passing test suite",
        },
        {
          name: "final output 2",
          fileType: ".md / .pdf",
          description: "Verification summary documenting root causes, judgment calls, and before/after test results",
        },
      ],
    };
  } else if (isData) {
    tpl = {
      defaultGoal: (app, supp, t) =>
        `I will audit, reconcile, and model messy multi-source records for ${t} in ${app}${supp ? ` supported by ${supp}` : ""} to resolve structural inconsistencies and anomalies. I will deliver a clean, formula-audited workbook/model and an executive decision summary ready for stakeholder review.`,
      appRelevance: [
        `${mainApp}: Perform multi-tab reconciliation, dynamic modeling, sensitivity analysis, and audit formula integrity.`,
        ...supportingList.map(
          (app) =>
            `${app}: Cross-check source extracts, validate transformations, and document methodology.`
        ),
      ].join("\n"),
      startingInput: `I will start from messy, unnormalized public/synthetic datasets for "${topic}" containing inconsistent date/currency formats, duplicate entity keys, missing reconciliation periods, and broken legacy formulas.`,
      chainVision: `Subsequent tasks in this chain can build quarterly variance monitoring dashboards, Monte Carlo risk simulations, or automated anomaly flagging pipelines on top of the reconciled baseline.`,
      expertiseWhat: `Diagnosing silent formula/aggregation errors (double-counting, circular references, mismatched granularity), normalizing dirty entity keys, constructing dynamic scenario toggles without hardcoding assumptions, and reconciling variances down to exact root causes.`,
      expertiseWhy: `Anyone can run a basic pivot or sum column, but catching subtle join fan-outs, misaligned fiscal calendars, or survivorship bias—and structuring an auditable model that stays intact when inputs change—requires years of domain practice.`,
      expertiseNovice: `A novice would delete "weird" rows without documenting outliers, hardcode values instead of dynamic formulas, or merge tables with duplicate keys that silently inflate totals. I will build explicit audit checks, reconciliation bridges, and transparent assumptions.`,
      anticipatedJudgmentCalls: [
        `1. Outlier & missing-data treatment: Decide whether to impute, isolate in an exception tab, or exclude malformed records based on materiality thresholds discovered during profiling.`,
        `2. Granularity & aggregation key choice: Determine the canonical reporting grain when source exports differ in timestamp or category taxonomy, depending on Phase 1 reconciliation gaps.`,
        `3. Scenario parameterization: Choose which sensitivity drivers warrant dynamic toggles versus fixed baseline assumptions once variance elasticity is tested in Phase 2.`,
      ].join("\n"),
      workflowPhases: [
        `Phase 1 (Data Profiling & Audit): Inspect raw input sheets/files in ${mainApp}, build row-count and checksum audit controls, and catalog formatting and key mismatches.`,
        `Phase 2 (Normalization & Reconciliation): Using Phase 1 findings, standardize keys/units, resolve duplicates, and build a reconciliation bridge tying raw totals to clean totals.`,
        `Phase 3 (Analytical Modeling & Sensitivity): Construct dynamic summary models, variance drivers, and multi-scenario stress tests on top of the reconciled data.`,
        `Phase 4 (QA Audit & Executive Packaging): Verify zero formula errors, stress-test edge cases, and export the final workbook and findings brief.`,
      ].join("\n"),
      workflowComplexity: `Work progresses from surface profiling of raw extracts to multi-table key reconciliation, then to interdependent dynamic modeling where every assumption propagates across scenarios, and finally to strict zero-error audit verification.`,
      workflowConstraints: `100% reconciliation tie-out between raw source totals and cleaned ledger, zero hardcoded overrides inside calculation cells, and full audit trail for every excluded or adjusted record.`,
      workflowFileChanges: `Unstructured raw extracts will be transformed into a structured multi-tab workbook with dedicated Raw, Audit/Reconciliation, Clean Model, and Summary tabs, plus a formatted output report.`,
      inputFiles: [
        {
          name: "input 1",
          fileType: ".csv / .xlsx",
          description: "Raw primary operational dataset with uncleaned keys and formatting discrepancies",
        },
        {
          name: "input 2",
          fileType: ".csv",
          description: "Secondary reference/lookup ledger for cross-period reconciliation",
        },
      ],
      finalOutputFiles: [
        {
          name: "final output 1",
          fileType: ".xlsx",
          description: "Fully reconciled, formula-audited workbook with sensitivity scenarios",
        },
        {
          name: "final output 2",
          fileType: ".pdf",
          description: "Executive reconciliation & variance summary report",
        },
      ],
    };
  } else if (isDesign) {
    tpl = {
      defaultGoal: (app, supp, t) =>
        `I will rework and refine an existing multi-layer design package for ${t} in ${app}${supp ? ` with ${supp}` : ""} to meet strict dimensional, accessibility, and production tolerances. I will produce an updated source file with organized components/layers and export a print/client-ready deliverable package.`,
      appRelevance: [
        `${mainApp}: Inspect geometry/components, enforce constraints and design tokens, resolve structural collisions, and generate production exports.`,
        ...supportingList.map(
          (app) =>
            `${app}: Validate standards compliance, inspect exported assets, or prepare technical documentation.`
        ),
      ].join("\n"),
      startingInput: `I will start from an unfinished/flawed working file for "${topic}" containing ungrouped layers, inconsistent tolerances/grid spacing, accessibility or clearance violations, and missing annotations.`,
      chainVision: `Follow-up tasks can branch into full interactive prototyping, manufacturing/construction detail sheets, or multi-variant localization and responsive breakpoints.`,
      expertiseWhat: `Auditing spatial/hierarchical constraints, resolving conflicting clearance or grid rules without compromising usability, establishing reusable component/layer architecture, and preparing tolerance-verified production exports.`,
      expertiseWhy: `Visual polish alone fails in real production: balancing ergonomic/regulatory standards, structural hierarchy, and maintainable file organization takes years of client and production handoff experience.`,
      expertiseNovice: `A novice would nudge elements visually without fixing underlying grid/constraint rules, detach shared components, or export assets with clipped tolerances and missing specs. I will enforce systematic tokens/layers and verify every measurement.`,
      anticipatedJudgmentCalls: [
        `1. Layout hierarchy vs. spatial constraints: Balance required clearances/margins against tight viewport or footprint limits discovered during Phase 1 audit.`,
        `2. Component abstraction depth: Decide which elements should become parameterized variants versus one-off overrides after mapping recurring patterns in Phase 2.`,
        `3. Export specification & fidelity: Choose optimal scale, line-weight/resolution, and annotation density so downstream reviewers or builders have unambiguous specs.`,
      ].join("\n"),
      workflowPhases: [
        `Phase 1 (Design Audit & Constraint Mapping): Open the starter file in ${mainApp}, audit layer structure, measurements, and standard violations.`,
        `Phase 2 (Structural & System Cleanup): Rebuild broken layout grids/constraints and standardize reusable components/styles based on Phase 1 issues.`,
        `Phase 3 (Detailed Revision & Edge-Case States): Resolve remaining collisions, add required edge states/annotations, and refine detail fidelity.`,
        `Phase 4 (Specification Check & Export): Run final measurement/contrast/preflight checks and export production deliverables.`,
      ].join("\n"),
      workflowComplexity: `Early phases isolate individual structural defects; middle phases resolve cascading layout dependencies across shared components; final phases enforce strict production tolerances and multi-format export readiness.`,
      workflowConstraints: `Strict adherence to dimensional/accessibility standards (contrast, minimum clearances, scale accuracy), clean non-destructive layer hierarchy, and zero unverified assets.`,
      workflowFileChanges: `Disorganized starter layers and non-compliant geometry will be restructured into named, constraint-driven components/layers with verified dimensions and production exports.`,
      inputFiles: [
        {
          name: "input 1",
          fileType: ".fig / .dwg / .blend",
          description: "Unfinished starter design file with layout/constraint issues",
        },
      ],
      finalOutputFiles: [
        {
          name: "final output 1",
          fileType: ".fig / .dwg / .blend",
          description: "Cleaned, constraint-verified production source file",
        },
        {
          name: "final output 2",
          fileType: ".pdf",
          description: "Annotated specification and review export",
        },
      ],
    };
  } else {
    tpl = {
      defaultGoal: (app, supp, t) =>
        `I will execute a structured, multi-phase professional revision for ${t} in ${app}${supp ? ` alongside ${supp}` : ""} starting from incomplete working files. I will produce a fully reconciled working file and a verified final deliverable ready for expert review.`,
      appRelevance: [
        `${mainApp}: Primary workspace for inspecting source material, executing complex domain transformations, and validating final output quality.`,
        ...supportingList.map(
          (app) =>
            `${app}: Supporting verification, cross-referencing, and deliverable validation.`
        ),
      ].join("\n"),
      startingInput: `I will start from an incomplete, unverified working package for "${topic}" that contains structural inconsistencies, unresolved edge cases, and missing documentation. All files use public/synthetic data with no confidential information.`,
      chainVision: `Follow-up tasks in this chain can expand into automated quality auditing, stakeholder presentation packages, or downstream integration with adjacent workflows.`,
      expertiseWhat: `Systematically diagnosing hidden structural defects in ${mainApp}, applying domain-specific standards to resolve conflicting requirements, and validating every transformation against real-world constraints.`,
      expertiseWhy: `Surface edits miss cascading dependencies. Knowing how an adjustment in one section constrains downstream deliverables—and catching subtle compliance or quality errors—comes only from years of hands-on professional practice.`,
      expertiseNovice: `A novice would make piecemeal edits without checking cross-dependencies, miss domain standards, and leave edge cases untested. I will audit systematically from first principles and verify every constraint.`,
      anticipatedJudgmentCalls: [
        `1. Scope of structural rework vs. incremental patching: Decide whether faulty starter sections need full restructuring based on Phase 1 audit findings.`,
        `2. Competing constraint trade-offs: Balance strict accuracy/compliance standards against practical usability or resource limits identified in Phase 2.`,
        `3. Verification depth: Determine which edge cases require dedicated stress-testing before finalizing deliverables in Phase 3.`,
      ].join("\n"),
      workflowPhases: [
        `Phase 1 (Baseline Audit): Inspect all starting files in ${mainApp}, identify defects, missing constraints, and structural bottlenecks.`,
        `Phase 2 (Core Restructuring): Apply domain-standard corrections and rebuild core sections using the Phase 1 defect map.`,
        `Phase 3 (Refinement & Edge Cases): Address interdependent constraints and validate edge-case behavior${supportingApps ? ` using ${supportingApps}` : ""}.`,
        `Phase 4 (Final QA & Packaging): Perform comprehensive quality checks and export all final output files.`,
      ].join("\n"),
      workflowComplexity: `Starts with diagnostic auditing, escalates into multi-dependency revisions where early decisions constrain later sections, and culminates in strict cross-checked QA verification.`,
      workflowConstraints: `Must adhere to professional domain standards, preserve auditability of all changes, and rely exclusively on commercially cleared tools and public/synthetic inputs.`,
      workflowFileChanges: `Starter files will be substantially reorganized, corrected for structural/compliance errors, enriched with verified metadata, and exported as final review-ready deliverables.`,
      inputFiles: [
        {
          name: "input 1",
          fileType: ".zip / .pdf",
          description: "Incomplete starter working package requiring expert restructuring",
        },
      ],
      finalOutputFiles: [
        {
          name: "final output 1",
          fileType: ".pdf / .zip",
          description: "Completed, QA-verified deliverable package",
        },
      ],
    };
  }

  const base = createEmptyDraftPayload(
    topic.length > 60 ? `${topic.slice(0, 57)}...` : topic
  );

  return {
    ...base,
    status: "ready",
    domain,
    goal: tpl.defaultGoal(mainApp, supportingApps, topic),
    mainApp,
    supportingApps,
    suggestApp: "",
    appRelevance: tpl.appRelevance,
    chainType,
    parentTaskLink: chainType === "Continue a chain" ? parentTaskLink : "",
    startingInput: tpl.startingInput,
    chainVision: tpl.chainVision,
    expertiseWhat: tpl.expertiseWhat,
    expertiseWhy: tpl.expertiseWhy,
    expertiseNovice: tpl.expertiseNovice,
    anticipatedJudgmentCalls: tpl.anticipatedJudgmentCalls,
    workflowPhases: tpl.workflowPhases,
    workflowComplexity: tpl.workflowComplexity,
    workflowConstraints: tpl.workflowConstraints,
    workflowFileChanges: tpl.workflowFileChanges,
    inputFiles: tpl.inputFiles,
    finalOutputFiles: tpl.finalOutputFiles,
  };
}
