# Feature Plan 146 – Structured Settings

_Linked specification:_ [spec.md](spec.md)  
_Status:_ Draft, waiting for Q-146-01 … Q-146-05  
_Last updated:_ 2026-12-28

> Guardrail: Keep this plan traceable back to the governing spec. Reference FR/NFR/Scenario IDs from `spec.md` where relevant, log any new high- or medium-impact questions in the feature's [open-questions.md](open-questions.md), and assume clarifications are resolved only when the spec’s normative sections (requirements/NFR/behaviour/telemetry) and, where applicable, ADRs under `docs/specs/6-decisions/` have been updated.

## Vision & Success Criteria
An admin opens a category, sees a few titled sections instead of one long list, and recognises the choice he wants (G1 … G3). A setting added by a migration alone still shows up (G4). Success: S-146-01 … S-146-19 covered, quality gate green, browser pass done, the maintainer has answered the open questions.

## Scope Alignment
- **In scope:** FR-146-01 … FR-146-16.
- **Out of scope:** N1 … N6, in particular the other admin pages and dialogs of the prototype.

## Dependencies & Interfaces
- Feature 139: `stores/SettingsState.ts` for loading, pending edits and writes, `v8/utils/settingsSearch.ts` for matching.
- Feature 145: `color_scheme` replaces `dark_mode_enabled`. The prototype still uses the old setting and has to be moved onto it before the first code PR.
- Nuxt UI components already in use. No new dependency.

## Assumptions & Risks
- **Assumptions:** `SettingsService.getAll()` returns every setting the admin may edit.
- **Risks / Mitigations:**
  - The prototype was written before this spec → each increment is taken over only after its scenarios are checked against the spec, and changed where the answers differ.
  - Settings end up under "More" unnoticed → a test lists the keys of `configs` without a place, so a new one is a visible decision and not a failure.
  - The settings page changes upstream meanwhile → small increments, rebased one at a time.
  - Four looks double the visual checks → colours only through the tokens in `settings-looks.css`, no colours in components.

## Implementation Drift Gate
Not run. After the last increment: compare every FR with code and tests, record the result here.

## Increment Map
Each increment is one PR unless Q-146-05 is answered with B. I2 … I4 consist of several slices of at most 90 minutes each, listed in [tasks.md](tasks.md).

1. **I1 – Agree on the spec**
   - _Goal:_ Q-146-01 … Q-146-05 answered, ADR-146-01 written, analysis gate passed.
   - _Exit:_ Spec PR merged.
2. **I2 – Tabs, sections and rows**
   - _Goal:_ FR-146-01 … FR-146-11 with the Light page.
   - _Steps:_ tests for the layout helper and the rows, then the helper, the rows, the page, "All settings" and the search results.
   - _Commands:_ `vp test resources/js/tests/v8`, `vp check --fix`, `vp run typecheck`, `php artisan test --filter=LangTest`.
   - _Exit:_ S-146-01 … S-146-11, S-146-18.
3. **I3 – Looks**
   - _Goal:_ FR-146-14, FR-146-15, as far as Q-146-02 allows.
   - _Exit:_ S-146-15 … S-146-17, contrast check of every look (NFR-146-01).
4. **I4 – Quick setup and gallery preview**
   - _Goal:_ FR-146-12.
   - _Exit:_ S-146-12, S-146-13.
5. **I5 – Switches for the custom code**
   - _Goal:_ FR-146-13. Contains the migration, so it stays a PR of its own.
   - _Commands:_ `vendor/bin/rector process`, `vendor/bin/php-cs-fixer fix`, `php artisan test --filter=MetaTest`, `make phpstan`.
   - _Exit:_ S-146-14.
6. **I6 – Landing page editor**
   - _Goal:_ FR-146-16.
   - _Exit:_ S-146-19.

## Scenario Tracking

| Scenario ID | Increment / Task reference | Notes |
|-------------|---------------------------|-------|
| S-146-01 … S-146-04 | I2 / T-146-03, T-146-04 | |
| S-146-05, S-146-06, S-146-11 | I2 / T-146-05, T-146-06 | |
| S-146-07 … S-146-09 | I2 / T-146-07 | |
| S-146-10 | I2 / T-146-08 | |
| S-146-18 | I2 / T-146-09 | Browser pass |
| S-146-15 … S-146-17 | I3 / T-146-10, T-146-11 | |
| S-146-12, S-146-13 | I4 / T-146-12 | |
| S-146-14 | I5 / T-146-13 | |
| S-146-19 | I6 / T-146-14 | |

## Analysis Gate
Not run. Blocked by the open questions.

## Exit Criteria
- All tasks done, quality gate green for PHP and frontend.
- Browser pass at 390 px, 1440 px and 2560 px, in light, dark and one right-to-left language.
- Roadmap, knowledge map, `DESIGN.md` and the how-to updated.

## Follow-ups / Backlog
- The other admin pages and dialogs in the same style (N5).
- Translations of `settings_layout.php` beyond English and German.
