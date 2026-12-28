# Feature 146 – Structured Settings

| Field | Value |
|-------|-------|
| Status | Draft |
| Last updated | 2026-12-28 |
| Owners | SerenaButler |
| Linked plan | [plan.md](plan.md) |
| Linked tasks | [tasks.md](tasks.md) |
| Roadmap entry | #146 (number provisional until the spec PR is opened) |

> Guardrail: This specification is the single normative source of truth for the feature. Track high- and medium-impact questions in the feature's [open-questions.md](open-questions.md), encode resolved answers directly in the Requirements/NFR/Behaviour/UI/Telemetry sections below (no per-feature `## Clarifications` sections), and use ADRs under `docs/specs/6-decisions/` for architecturally significant clarifications (referencing their IDs from the relevant spec sections).

## Overview
The v8 Settings page lists several hundred settings category by category, as long pages of rows with full-sentence labels. Even with Expert Mode off an admin has to scroll and read a lot to find out what a setting changes in the gallery. This feature sorts the same settings into tabs and sections, shows choices as pictures or radio buttons, locks what has no effect yet and says why, and adds a short guided setup.

It is a presentation layer in the v8 frontend. Keys, stored values, validation, permissions and the settings API stay as they are. The one exception is a pair of switches for the custom CSS and JS (FR-146-13), which need a migration.

A prototype exists in the branch `feature/settings-structure` of the fork `SerenaButler/Lychee-Laravel`. It was built before this specification to find the design, so it is evidence for the discussion and not an approved implementation. Where the answers to the open questions differ from it, the prototype changes.

## Goals
- G1 – An admin finds a setting by the place in the gallery it affects, without reading a whole category.
- G2 – A choice can be recognised from a picture or a short label instead of being recalled from its value.
- G3 – A setting that has no effect at the moment is visibly locked and names the setting it waits for.
- G4 – Adding a setting stays as easy as it is today: a migration alone makes it appear on the page.
- G5 – A new admin gets a sensible gallery from seven questions.
- G6 – The page works at 390 px width as well as on a desktop.

## Non-Goals
- N1 – The v7 frontend.
- N2 – Changing, renaming or removing existing settings, their values or their defaults.
- N3 – The settings search itself (Feature 139). Its rules stay, its results are drawn in the new rows (FR-146-10).
- N4 – The gallery that visitors see. Looks and type size apply to admin pages only.
- N5 – Other admin pages and dialogs (Users, Jobs, Sharing, Profile, Diagnostics, Maintenance, Moderation, Tags, Bulk Album Edit). The prototype restyles them too. They follow as features of their own once this one is agreed.
- N6 – Coloured looks in dark mode.

## Functional Requirements

| ID | Requirement | Success path | Validation path | Failure path | Telemetry & traces | Source |
|----|-------------|--------------|-----------------|--------------|--------------------|--------|
| FR-146-01 | Every settings category is shown as tabs, each holding titled sections. The tab strip is present even with a single tab, so the page does not jump between categories. | Opening a category shows its first tab. | Empty sections and tabs are left out. | A category without a layout of its own shows all its settings in one section. | None. | Owner |
| FR-146-02 | No setting returned by the API is ever hidden because the layout does not know it. Unknown settings appear in a last tab "More". Where a setting is placed is decided by Q-146-01. | A migration adds a setting, and it appears under "More" without any frontend change. | A key listed in a layout but not returned by the API is ignored. | None. | None. | Maintainer, 2026-12-27 (flexibility must stay) |
| FR-146-03 | `version` and `email` are not listed in the new rows. `version` stays available in the old settings style. | As described. | None. | None. | None. | Existing behaviour (`isSettingShown`) |
| FR-146-04 | Each row has a short label. The full text and the details are behind an info button. Settings that can expose photos or grant access always show their text. | The info button opens the text by click, keyboard and touch. | A setting without a short label shows its full label. | None. | None. | Owner |
| FR-146-05 | Up to six choices are radio buttons, more are a select. Layouts, cover shapes, overlays, loading modes and positions are picture choices. | The stored value is selected. | A stored value that is no longer among the choices leaves every choice unselected and is not changed. | None. | None. | Owner |
| FR-146-06 | A setting whose `required_keys` are not met is left out of its tab. On "All settings" and in the search results it is listed, locked, with the name of the setting that must be on. | Turning the required switch on shows or unlocks the row at once, before saving. | None. | None. | None. | Existing `required_keys` |
| FR-146-07 | A distance and its direction (`*_shift_x`, `*_shift_x_direction`) are one slider with zero in the middle. | Both keys become pending together. | None. | None. | None. | Owner |
| FR-146-08 | All edits stay pending until Save. A bar names their number and offers Save and Discard. It takes the place of `ConfirmSave.vue`. | Save writes every pending edit through `SettingsState.write()`, Discard drops them. | An edit back to the stored value is no longer pending. | A failed write keeps the edits pending and shows the server's message (FR-139-17). | None. | FR-139-16 … FR-139-18 |
| FR-146-09 | Expert Mode is one switch in the page header, valid for every category. | Turning it on shows the expert rows in their sections. | None. | None. | None. | Owner |
| FR-146-10 | The search of Feature 139 lists its matches in the new rows, grouped by category and section. It also searches the short labels. | "footer" lists the matching rows of every category. | Expert rows are listed and locked while Expert Mode is off (FR-139-04). | No match shows the text of FR-139-05. | None. | Feature 139 |
| FR-146-11 | "All settings" shows every category on one page with a jump list beside it. The old settings style with raw keys and values stays available there. | As described. | None. | None. | None. | Existing behaviour |
| FR-146-12 | Quick setup asks seven questions (photo layout, cover shape, titles, order, loading, photo view, who sees new albums), shows a preview and a summary, and writes only what differs. | Apply saves the changes and opens the Gallery category. | When the stored values match no answer, none is preselected, and they are kept unless an answer is chosen. | As FR-146-08. | None. | Owner |
| FR-146-13 | `custom_css_enabled` and `custom_js_enabled` (both on by default) stop the custom CSS and JS from being loaded without deleting the code. | Off: the page of every visitor is served without the file. | None. | None. | None. | Owner |
| FR-146-14 | An admin can choose the look of the settings page: Light, Pastel, Bold or Custom (own colours). The choice is kept in the browser. **Light is the default** and follows the neutral surfaces of `DESIGN.md`. Whether the coloured looks are accepted is Q-146-02. | The page changes at once, nothing is written to the server. | An unknown stored look falls back to Light. A broken stored colour falls back to the preset. | None. | None. | Owner, 2026-12-28 |
| FR-146-15 | Looks apply in light mode only. In dark mode the page uses the standard dark surfaces and the switch is hidden. | As described. | None. | None. | None. | Owner |
| FR-146-16 | The landing page editor uses the same tabs and rows, with the live preview beside them. | An edit shows in the preview before it is saved. | Settings that have no effect in the chosen layout are left out. | As FR-146-08. | None. | Owner |

### Changes to Feature 139
- `ConfirmSave.vue` is replaced by the bar of FR-146-08 and the header switch of FR-146-09.
- In the new rows, highlighting a required setting while its dependent is hovered (S-139-10) is replaced by the lock and its text (FR-146-06). The old settings style keeps the highlight.
- In the new rows, only matches are mounted (FR-139-07 keeps all rows mounted). The rows hold no state of their own, so no typed text is lost. Mounting stays in chunks of 40 (NFR-139-02).

## Non-Functional Requirements

| ID | Requirement | Driver | Measurement | Dependencies | Source |
|----|-------------|--------|-------------|--------------|--------|
| NFR-146-01 | Text and controls meet WCAG AA contrast in Light, Pastel, Bold and dark mode. For Custom, text colours are derived from the chosen backgrounds. | Accessibility | Contrast check of each look, still to be done | `settings-looks.css` | `DESIGN.md` |
| NFR-146-02 | Everything works by keyboard, and state is announced (`aria-pressed`, `aria-expanded`, `role="switch"`, labelled groups). | Accessibility | Vitest and a manual pass | Nuxt UI | WCAG 2.1 |
| NFR-146-03 | No horizontal scrolling at 390 px. The navigation folds up to one bar below `lg`. | Phone use | Browser pass at 390 px | None | G6 |
| NFR-146-04 | Lines of explaining text stay within a readable length, the page is at most `88rem` wide. | Readability | Browser pass at 1440 px and 2560 px | None | Owner |
| NFR-146-05 | The page works in right-to-left languages. | Localisation | Manual pass in Arabic or Persian, still to be done | Logical CSS properties | Existing practice |
| NFR-146-06 | New texts exist in every locale, English where no translation is available. | Localisation | `LangTest` | `lang/*/settings_layout.php` | Localisation guide |
| NFR-146-07 | No new dependency. | Maintenance | `package.json`, `composer.json` unchanged | None | `AGENTS.md` |
| NFR-146-08 | Base type size of the settings page is 14 px, card titles 15 px, explanations 13 px, subject to Q-146-03. | Density | Computed style | `settings-looks.css` | Owner |

## UI / Interaction Mock-ups

### Category page, desktop
```
+--------------------------------------------------------------------------------------+
| ☰                     Settings     Expert Mode (o ) 🎓   Colors [*Light|Pastel|Bold|Custom] |
+--------------------------------------------------------------------------------------+
| 🔍 Search settings…                                                                   |
|                                                                                      |
| +------------------+  /*Album overview*\ /Inside an album\ /Photo viewer\ /Access\   |
| | ✨ Quick setup    | +--------------------------------------------+ +--------------+ |
| | ---------------- | | ▦ Layout                                   | | Your gallery | |
| |  General         | |  View ⓘ                                    | | [ preview  ] | |
| |  Basics          | |   [(•) Grid  ▦▦▦ ]   [( ) List  ≡≡≡ ]       | | [ preview  ] | |
| | *Gallery*        | |  ----------------------------------------  | |              | |
| |  Landing page    | |  Minimum cover width (px) ⓘ    [ − 175 + ] | |              | |
| |  …               | +--------------------------------------------+ +--------------+ |
| | ---------------- | | ⧉ Covers                                   |                  |
| |  Modules       > | |  …                                         |                  |
| |  Advanced      > | +--------------------------------------------+                  |
| | ---------------- |                                                                 |
| |  Custom CSS & Js |   The preview is shown for the Gallery category only.           |
| |  All settings    |                                                                 |
| +------------------+                                                                 |
+--------------------------------------------------------------------------------------+
```

### Unsaved edits and a locked row
```
| ⚠ Unsaved changes: 1                                        [ Discard ]  [*Save*]    |
+--------------------------------------------------------------------------------------+
| © Copyright                                                                          |
|  Show copyright ⚠ (click: back to the stored value)                          (o )    |
|  ----------------------------------------------------------------------------------  |
|  First year                                                         [ − 2019 + ]     |  locked,
|  Available when "Show copyright" is on.                                              |  dimmed
```

### Search results
```
| 🔍 footer                                                                       [x]   |
|  ▭ Footer                                             <- category                    |
|  +--------------------------------------------------------------------------------+  |
|  | © Copyright                                        <- section                  |  |
|  |  Show copyright                                                        ( o)    |  |
|  +--------------------------------------------------------------------------------+  |
|  | T Text                                                                         |  |
|  |  Additional text ⓘ                                  [                     ]    |  |  locked
|  |  Available when "Expert Mode" is on.                                           |  |
```

### Phone, 390 px
```
+-----------------------------+
| ☰              (o ) 🎓      |
+-----------------------------+
| 🔍 Search settings…          |
| [ ☰ Gallery             ˅ ] |  <- folded navigation
| /  ▦   \/  ▤   \/  👁  \     |  <- icon above the label
| /*Albums*\/Album\/Viewer\   |
| +-------------------------+ |
| | ▦ Layout                | |
| |  View ⓘ                 | |
| |  [(•) Grid] [( ) List]  | |
| +-------------------------+ |
+-----------------------------+
```

## Branch & Scenario Matrix

| Scenario ID | Description / Expected outcome |
|-------------|--------------------------------|
| S-146-01 | A category with a layout shows its tabs and sections in the order of the layout |
| S-146-02 | A setting unknown to the layout appears under "More" |
| S-146-03 | A category without a layout shows one tab with every setting |
| S-146-04 | A layout key the API does not return leaves no empty section or tab |
| S-146-05 | Turning a required switch on shows its dependents before saving, turning it off hides them |
| S-146-06 | On "All settings" a dependent is locked and names its switch |
| S-146-07 | An edit is counted in the bar, going back to the stored value removes it |
| S-146-08 | Save writes every pending edit once, a failed Save keeps them |
| S-146-09 | Discard restores the stored values |
| S-146-10 | A search lists matches in the new rows, an expert row is locked while Expert Mode is off |
| S-146-11 | A distance slider moved below zero sets the distance and the opposite direction |
| S-146-12 | Quick setup writes only the values that differ from the stored ones |
| S-146-13 | Quick setup keeps a stored combination that matches no answer |
| S-146-14 | With `custom_css_enabled` off no visitor page links the custom CSS, the saved code is unchanged. The same for JS |
| S-146-15 | Without a stored choice the look is Light |
| S-146-16 | An unknown stored look falls back to Light, a broken stored colour to its preset |
| S-146-17 | In dark mode no look is applied and the switch is hidden |
| S-146-18 | At 390 px nothing scrolls sideways and the navigation folds up |
| S-146-19 | A landing page edit shows in the live preview before it is saved |

## Test Strategy
- **Models / Actions:** None.
- **REST API (v2/v3):** Unchanged. The existing settings tests must stay green.
- **Artisan commands:** None.
- **Blade:** `tests/Unit/View/Components/MetaTest.php` for FR-146-13.
- **Frontend (v8):** Vitest for the layout helper, rows, page, search results, looks and landing preview. Browser pass at 390 px, 1440 px and 2560 px, in light, dark and one right-to-left language.
- **Docs/Contracts:** `LangTest`. No API resource changes, so no new TypeScript types, unless Q-146-01 is answered with A.

## Interface & Contract Catalogue

### Domain Objects
| ID | Description | Modules |
|----|-------------|---------|
| DO-146-01 | `SettingsTab` with `SettingsSection[]`: id, icon, setting keys | `v8/utils/settingsLayout.ts` |
| DO-146-02 | Settings `custom_css_enabled`, `custom_js_enabled` (`0\|1`, default `1`, category `Admin`) | migration, `App\View\Components\Meta` |
| DO-146-03 | Look and own colours, browser storage keys `lychee-settings-look`, `lychee-settings-look-colors` | `v8/utils/settingsLooks.ts`, `v8/composables/settings/useSettingsLook.ts` |

### API Routes / Services
None.

### CLI Commands / Flags
None.

### Telemetry Events
None.

### Fixtures & Sample Data
None.

### UI States
| ID | State | Trigger / Expected outcome |
|----|-------|---------------------------|
| UI-146-01 | Clean | No pending edit, no bar |
| UI-146-02 | Pending | At least one edit, bar with count, Save and Discard |
| UI-146-03 | Saving | A write runs, content closed to input, Save shows it is loading (FR-139-18) |
| UI-146-04 | Locked row | Required setting off, or an expert row in the results with Expert Mode off |
| UI-146-05 | Searching | Query present, results in place of navigation and tabs |

## Telemetry & Observability
None. Lychee sends no telemetry for settings.

## Documentation Deliverables
- Roadmap entry, knowledge map section "Structured Settings", update of the section "Settings Search (Feature 139)".
- `DESIGN.md`: the exceptions agreed in Q-146-02 … Q-146-04, if any.
- A short how-to "Place a new setting on the settings page", matching the answer to Q-146-01.
- ADR-146-01 for the answer to Q-146-01.

## Fixtures & Sample Data
None.

## Spec DSL
```
domain_objects:
  - id: DO-146-01
    name: SettingsTab
  - id: DO-146-02
    name: custom code switches
    fields:
      - name: custom_css_enabled
        type: "0|1"
        default: "1"
      - name: custom_js_enabled
        type: "0|1"
        default: "1"
  - id: DO-146-03
    name: SettingsLook
    fields:
      - name: look
        type: "light|pastel|bold|custom"
        default: light
routes: []
cli_commands: []
telemetry_events: []
fixtures: []
ui_states:
  - id: UI-146-01
    description: Clean
  - id: UI-146-02
    description: Pending edits
  - id: UI-146-03
    description: Saving
  - id: UI-146-04
    description: Locked row
  - id: UI-146-05
    description: Searching
```
