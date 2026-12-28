# Feature 146 Tasks – Structured Settings

_Status: Draft_  
_Last updated: 2026-12-28_

> Keep this checklist aligned with the feature plan increments. Stage tests before implementation, record verification commands beside each task, and prefer bite-sized entries (≤90 minutes).
> **Mark tasks `[x]` immediately** after each one passes verification—do not batch completions. Update the roadmap status when all tasks are done.
> When referencing requirements, keep feature IDs (`F-`), non-goal IDs (`N-`), and scenario IDs (`S-<NNN>-`) inside the same parentheses immediately after the task title (omit categories that do not apply).
> When new high- or medium-impact questions arise during execution, add them to the feature's [open-questions.md](open-questions.md) instead of informal notes, and treat a task as fully resolved only once the governing spec sections (requirements/NFR/behaviour/telemetry) and, when required, ADRs under `docs/specs/6-decisions/` reflect the clarified behaviour.

Code for most tasks exists in the prototype branch. A task is ticked only when its code has been checked against the agreed spec and merged.

## Checklist

### I1 – Agree on the spec
- [ ] T-146-01 – Get Q-146-01 … Q-146-05 answered, fold the answers into the spec, write ADR-146-01.
- [ ] T-146-02 – Move the prototype onto `color_scheme` (Feature 145) and run the analysis gate.

### I2 – Tabs, sections and rows
- [ ] T-146-03 – Tests for the layout helper (FR-146-01 … FR-146-03, S-146-01 … S-146-04).  
  _Verification commands:_ `vp test resources/js/tests/v8/utils/settingsLayout.test.ts`
- [ ] T-146-04 – Layout helper and the place of each setting, as decided in Q-146-01 (FR-146-02).  
  _Verification commands:_ as above, `vp run typecheck`
- [ ] T-146-05 – Tests for the rows: labels, choices, locks, distance slider (FR-146-04 … FR-146-07, S-146-05, S-146-06, S-146-11).  
  _Verification commands:_ `vp test resources/js/tests/v8/components/settings/StructuredSettings.test.ts`
- [ ] T-146-06 – Rows and picture choices (FR-146-04 … FR-146-07).  
  _Verification commands:_ as above, `vp check --fix`, `php artisan test --filter=LangTest`
- [ ] T-146-07 – Page with navigation, bar for unsaved edits and header switch, tests first (FR-146-08, FR-146-09, S-146-07 … S-146-09).  
  _Verification commands:_ `vp test resources/js/tests/v8/views/admin/Settings.test.ts`
- [ ] T-146-08 – "All settings" and search results in the new rows, tests first (FR-146-10, FR-146-11, S-146-10).  
  _Verification commands:_ `vp test resources/js/tests/v8/components/settings`
- [ ] T-146-09 – Browser pass: 390 px, 1440 px, 2560 px, dark mode, one right-to-left language, keyboard only (NFR-146-02 … NFR-146-05, S-146-18).

### I3 – Looks
- [ ] T-146-10 – Looks with Light as the default, tests first (FR-146-14, FR-146-15, S-146-15 … S-146-17).  
  _Verification commands:_ `vp test resources/js/tests/v8/utils/settingsLooks.test.ts`
- [ ] T-146-11 – Contrast check of every look (NFR-146-01).

### I4 – Quick setup
- [ ] T-146-12 – Questions, preview and summary, tests first (FR-146-12, S-146-12, S-146-13).  
  _Verification commands:_ `vp test resources/js/tests/v8/utils/settingsLayout.test.ts`

### I5 – Switches for the custom code
- [ ] T-146-13 – Migration, `Meta` component and switches, tests first (FR-146-13, S-146-14).  
  _Verification commands:_ `php artisan test --filter=MetaTest`, `make phpstan`

### I6 – Landing page editor
- [ ] T-146-14 – Editor in the new rows with live preview, tests first (FR-146-16, S-146-19).  
  _Verification commands:_ `vp test resources/js/tests/v8/utils/landingPreview.test.ts`

### Closing
- [ ] T-146-15 – Roadmap, knowledge map, `DESIGN.md`, how-to, drift gate.

## Notes / TODOs
- The test that lists settings without a place (plan, risks) does not exist in the prototype yet.
