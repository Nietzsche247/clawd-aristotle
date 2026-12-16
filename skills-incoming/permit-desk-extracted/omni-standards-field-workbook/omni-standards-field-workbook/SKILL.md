---
name: omni-standards-field-workbook
description: Apply Omni Pool Builders' own construction standard, the Omni Pool Construction Systems Field Workbook v0.2 (Chapters 0 to 18, Gate 0 through Gate 10, Field Forms A to H, claim IDs, crucible protocol). Use when a task needs Omni's internal field rules, gate release conditions, stop conditions, required evidence, hold points, form content, role authority, or a citable Omni claim ID for pool, spa, overflow-edge, or water-feature construction. Pairs with phta-build-pool-systems (PHTA book baseline); this skill is the [OMNI] layer.
---

# Omni Standards Field Workbook

This skill is Omni's own standard. The PHTA Builder's Manual skill (`phta-build-pool-systems`) answers "what does the industry baseline say"; this skill answers "what does Omni require, at which gate, with what evidence, signed by whom." Label anything drawn from here `[OMNI]`.

## What is bundled

`references/` holds the full workbook text converted section by section from the v0.2 .docx (2026-09-12), tables preserved.

| Path | Contents |
|---|---|
| `references/INDEX.md` | Routing table: every chapter, form, and record with file path, gates, base claim ID, and size. Read first. |
| `references/chapters/CH00..CH18_*.md` | The 19 chapters. Each chapter (1 to 18) follows one anatomy: Purpose, Correct Outcome, Whole System Logic, Authority Checkpoints, Required Inputs, Design and Field Controls (claim IDs), Coordinated Sequence, Interface and Evidence Matrix, Stop Conditions, Release Evidence, Common Failures and Diagnostic Direction, Competency Prompts. |
| `references/forms/FORM_A..H_*.md` | The eight Gate 5 field forms (project and authority record, preflight, penetration schedule, hydrostatic test log, reinforcing and shell readiness, bonding and electrical rough, evidence and deviation register, Gate 5 release). |
| `references/records/*.md` | Gate 0 to 10 master release map, reusable gate release record, crucible challenge record, agent claim intake record, calc check record, operating-mode valve matrix, commissioning baseline, concealed-work evidence map, owner teach-back, common failures, competency check, supervisor answer guide, glossary, technical source register, chapter maintenance standard. |
| `references/FRONT_MATTER.md` | Document control, revision record, chapter roadmap. |
| `references/manifest.json` | Machine-readable license, authority model, source labels, claim record schema, crucible protocol, agent stop conditions, chapter list. |

Chapters run 1,000 to 3,000 words each. Load only the chapter or form the task needs.

## Authority: what this workbook is and is not

1. Controlling order, highest first: current law, adopted code, and AHJ direction; sealed engineering, geotechnical direction, and approved project documents; current manufacturer instructions and listed assemblies; applicable PHTA publications; approved Omni standards and project-selected reference systems.
2. The workbook is a published open reference (CC BY 4.0 for Omni-original material). A section is an enforceable Omni internal requirement only where Omni approvers recorded that in writing, and it applies to a project only after the project's controlling authorities and release conditions are confirmed. Do not present it as code, engineering, or PHTA text.
3. Requirement words are exact: **Must** is a release condition (failure stops the affected work); **Should** is the preferred method (deviation needs documented technical justification); **May** is an allowed option that still needs compatibility review; **Stop** means do not conceal, energize, fill, or continue, escalate and resolve.
4. Source labels: `[CURRENT]` verified current authority; `[PROJECT]` issued project document or field evidence; `[BOOK]` PHTA content with printed-page citation; `[PACK]` teach-first explanation or recomputation; `[OMNI]` approved Omni practice or project-selected reference topology.

## Gate map

| Gate | Decision | Owning chapters |
|---|---|---|
| 0 | Project basis | CH01 |
| 1 | Site and concept | CH04, CH05 |
| 2 | Coordinated design | CH02, CH04, CH07, CH08, CH09, CH10, CH14 |
| 3 | Preconstruction | CH03 (safety, all gates) |
| 4 | Excavation and subgrade | CH05, CH06 |
| 5 | Rough in (plumbing, embeds, reinforcing, bonding, pressure tests) | CH07, CH08, CH10, CH11, CH14, Forms A to H |
| 6 | Shell acceptance | CH07, CH12 |
| 7 | Backfill, pad, utilities | CH08, CH13 |
| 8 | Deck and finish readiness | CH15, CH16 |
| 9 | Startup and commissioning | CH09, CH10, CH14, CH17 |
| 10 | Closeout | CH18 |

Full release conditions and minimum evidence for each gate: `references/records/Gate_0_Through_Gate_10_Master_Release_Map.md`. Gate passage never overrides a higher authority and never cures an open conflict.

## How to work a request

1. Read `references/INDEX.md`. Pick the chapter(s) that own the gate or subject, plus the adjacent chapters that own its interfaces (each chapter's Interface and Evidence Matrix names them).
2. For a field question, answer from the chapter's Design and Field Controls table and cite the control's claim ID (pattern `OMNI-PCSFW-v0.2-C{chapter}-{topic}-{sequence}`, for example `C08-CTRL-01` under base `OMNI-PCSFW-v0.2-C08-PLUMB-01`).
3. For a gate or hold-point question, use the chapter's Stop Conditions and Release Evidence sections plus the master release map. For Gate 5 specifically, CH11 is the complete model and Forms A to H are the paperwork.
4. For "what do I fill out," return the form content from `references/forms/`, in full, ready to paste.
5. For a failure or dispute, start at the chapter's Common Failures and Diagnostic Direction, then `references/records/Common_Failures_and_Diagnostic_Path.md`.
6. For training or competency, use the chapter's Competency Prompts, `records/Competency_Check.md`, and `records/Supervisor_Answer_Guide.md`.
7. When the answer needs the book behind a rule (turnover math, TDH, bonding detail, overflow surge volume), route to `phta-build-pool-systems` for the `[BOOK]` citation and keep this workbook as the `[OMNI]` layer on top.
8. For an Omni estimate, Simple Set, ProDBX, or workbook-persistence request, this skill supplies field rules and evidence requirements only; product, pricing, and production-state decisions belong to their owning Omni skills.

## Agent stop conditions

Stop and say so, rather than answer, when any of these holds (from CH00 Agent Safety Boundary and `manifest.json`):

- The controlling jurisdiction, project revision, product model, or required professional review is unknown.
- The answer would convert a general example into an unverified project dimension, setting, dose, pressure, or structural requirement.
- Sources conflict, are stale, omit known errata, or do not match the project type.
- The answer could authorize concealment, energization, pressure, filling, loading, chemical addition, structural change, or operation without the assigned human release.
- Code compliance would be inferred from photographs, popularity, or another agent's unsupported statement.

Role authority is fixed by CH00 Role Authority: the technician signs the work record and does not approve a design deviation outside assigned authority; the superintendent owns the gate package and blocks concealment when any release item is missing; the designer resolves design conflicts and issues revised documents or written direction; the project manager confirms approved documents and required external approvals are current and distributed; the licensed trade or engineer provides the discipline approval, inspection, or sealed direction reserved to them. An agent holds none of these roles and never releases a gate.

## Citing and challenging the workbook

Cite as: `Omni Pool Construction Systems Field Workbook v0.2, Ch. 8, C08-CTRL-01 (references/chapters/CH08_Physical_Plumbing_Topology.md) [OMNI]`.

Recommended attribution when material leaves Omni: "Omni Pool Builders and Design, Omni Pool Construction Systems Field Workbook, v0.2, 2026, CC BY 4.0 for Omni-original material." PHTA content, codes, manufacturer literature, and other third-party material are excluded from that license.

To propose a correction, follow the crucible protocol in CH00 and fill `references/records/Crucible_Challenge_and_Correction_Record.md`: identify version, heading, and claim ID; state the defect, consequence, and applicability; attach the strongest primary source; separate observation, interpretation, calculation, and proposed correction; route safety-critical subjects to the discipline owner; preserve the original claim and disposition; canonical changes ship as a new version. Claim states: proposed, evidence_supported, field_validated, approved, superseded, withdrawn.

## Output rules

- Lead with the gate, the controlling claim IDs, and the evidence required. Tables over prose.
- Quote requirement words exactly as the workbook uses them (Must, Should, May, Stop).
- Never mark a gate passed, a test accepted, or a deviation closed; report what the record requires and who signs.
- Mark every rule `[OMNI]` and every book reference `[BOOK]` so nobody mistakes Omni practice for PHTA or code.
- No em-dashes in anything headed for production documents.

## Maintaining this skill

The source of truth is the workbook .docx on nietzsche2025 and in the Omni-The Company Project. When a new workbook version is published, regenerate `references/` from the new .docx and manifest (one file per Heading 1, tables preserved), update the version everywhere in this file, and bump the base claim IDs in `INDEX.md`. Do not hand-edit chapter files; edits go into the workbook via the crucible process and flow back on the next conversion.
