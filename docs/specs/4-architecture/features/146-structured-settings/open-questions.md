# Open Questions – Feature 146

Open questions for [Feature 146](spec.md). Log every high- and medium-impact question here (table row + Question Details entry) before asking the user; see [open-questions-format.md](../../spec-guidelines/open-questions-format.md). Once answered, fold the outcome into [spec.md](spec.md) (and an ADR when architecturally significant), then mark the entry resolved.

## Active Questions

| Question ID | Feature | Priority | Summary | Status | Opened | Updated |
|-------------|---------|----------|---------|--------|--------|---------|
| Q-146-01 | 146 | High | Where is the place of a setting kept? A: in `configs`, B: in the frontend | Open | 2026-12-28 | 2026-12-28 |
| Q-146-02 | 146 | High | Are coloured looks acceptable on admin pages? A: yes, opt-in, B: only Light and Custom, C: no looks | Open | 2026-12-28 | 2026-12-28 |
| Q-146-03 | 146 | Medium | Base type size of the settings page? A: 14 px, B: 16 px | Open | 2026-12-28 | 2026-12-28 |
| Q-146-04 | 146 | Medium | Style of secondary buttons? A: `outline` beside inputs, B: Ghost-First everywhere | Open | 2026-12-28 | 2026-12-28 |
| Q-146-05 | 146 | Medium | How is it delivered? A: spec first, then small PRs, B: one PR | Open | 2026-12-28 | 2026-12-28 |

## Question Details

### ❓ Q-146-01 · Where the place of a setting is kept

**Status:** Open  
**Feature:** F-146 – Structured Settings  
**Preferred option:** 🅰️ (**recommended**) Option A – Tab and section in `configs`  

**Question**  
Today a migration alone puts a setting on the page. With tabs and sections, something has to say where it belongs. Should that be the database or the frontend?

---

#### 🅰️ (**recommended**) Option A – Tab and section in `configs`
- **Idea:** Two nullable columns in `configs`, set by the migration that adds the setting. Empty means "More".
- **Spec impact:** FR-146-02 gets the columns, one more migration fills them for the existing settings, `ConfigResource` returns them.
- **Pros:**  
  - ✅ A setting and its place arrive in one migration, no frontend change  
  - ✅ The page stays driven by the database, as it is now  
- **Cons:**  
  - ❌ A large one-time migration for the existing settings  
  - ❌ Moving a setting later needs a migration  

---

#### 🅱️ Option B – Layout file in the frontend
- **Idea:** `settingsLayout.ts` lists tabs, sections and keys, as the prototype does. Unknown keys go to "More".
- **Spec impact:** None beyond the current text.
- **Pros:**  
  - ✅ No database change  
  - ✅ Rearranging is one file  
- **Cons:**  
  - ❌ Placing a new setting well needs a second change, about 1,460 lines away from its migration  
  - ❌ The file can fall behind, and "More" grows  

---

**Next action**  
Maintainer to choose. The answer becomes ADR-146-01.

### ❓ Q-146-02 · Coloured looks on admin pages

**Status:** Open  
**Feature:** F-146 – Structured Settings  
**Preferred option:** 🅰️ (**recommended**) Option A – All four looks, Light by default  

**Question**  
`DESIGN.md` asks for neutral chrome ("The Chrome Stays Neutral Rule"). Pastel and Bold tint panels, headers and navigation. Is that acceptable as a personal choice?

---

#### 🅰️ (**recommended**) Option A – All four looks, Light by default
- **Idea:** Light follows `DESIGN.md` and is what everyone gets. Pastel, Bold and Custom are chosen per browser, on admin pages, in light mode only.
- **Spec impact:** FR-146-14 as written, `DESIGN.md` names the exception.
- **Pros:**  
  - ✅ Out of the box the page keeps the rule  
  - ✅ Stronger areas separate navigation, sections and preview for those who find the neutral page too pale  
  - ✅ The gallery is not affected  
- **Cons:**  
  - ❌ Four looks to check when the page changes  
  - ❌ An exception to a design rule  

---

#### 🅱️ Option B – Light and Custom
- **Idea:** No built-in coloured looks, own colours stay possible.
- **Spec impact:** FR-146-14 and FR-146-15 shortened.
- **Pros:**  
  - ✅ Fewer looks to maintain  
- **Cons:**  
  - ❌ Everyone who wants more contrast has to build it  

---

#### 🅲 Option C – No looks
- **Idea:** One neutral page.
- **Spec impact:** FR-146-14 and FR-146-15 dropped.
- **Pros:**  
  - ✅ No exception, least code  
- **Cons:**  
  - ❌ Colours are left to the custom CSS, which every visitor loads  

---

**Next action**  
Maintainer to choose. The feature owner asks for A.

### ❓ Q-146-03 · Base type size of the settings page

**Status:** Open  
**Feature:** F-146 – Structured Settings  
**Preferred option:** 🅰️ (**recommended**) Option A – 14 px  

**Question**  
The standard body size is 16 px. The settings page is dense, and 16 px felt too large in use. Is 14 px acceptable there?

---

#### 🅰️ (**recommended**) Option A – 14 px
- **Idea:** 14 px for rows, 15 px for card titles, 13 px for explanations, set in one place.
- **Spec impact:** NFR-146-08 as written, `DESIGN.md` names the exception.
- **Pros:**  
  - ✅ More settings in view, less scrolling  
- **Cons:**  
  - ❌ Smaller text than elsewhere  

---

#### 🅱️ Option B – 16 px
- **Idea:** Keep the standard size.
- **Spec impact:** NFR-146-08 dropped.
- **Pros:**  
  - ✅ Same size on every page  
- **Cons:**  
  - ❌ Longer pages, the opposite of what this feature is for  

---

**Next action**  
Maintainer to choose.

### ❓ Q-146-04 · Style of secondary buttons

**Status:** Open  
**Feature:** F-146 – Structured Settings  
**Preferred option:** 🅰️ (**recommended**) Option A – `outline` beside inputs  

**Question**  
"The Ghost-First Rule" starts every button as `ghost`. The prototype mostly uses `outline`, so that a button in a row of inputs is recognised as one. Keep it?

---

#### 🅰️ (**recommended**) Option A – `outline` beside inputs
- **Idea:** `outline` for secondary actions beside inputs and in the bar for unsaved edits, `ghost` elsewhere, one `solid` button per view.
- **Spec impact:** A sentence in `DESIGN.md`, the prototype is checked against it.
- **Pros:**  
  - ✅ Same height and border as the inputs next to it  
- **Cons:**  
  - ❌ A second exception to a design rule  

---

#### 🅱️ Option B – Ghost-First everywhere
- **Idea:** Apply the rule as it stands.
- **Spec impact:** None, the prototype changes.
- **Pros:**  
  - ✅ No exception  
- **Cons:**  
  - ❌ Text-only buttons are easy to miss between bordered inputs  

---

**Next action**  
Maintainer to choose.

### ❓ Q-146-05 · Delivery

**Status:** Open  
**Feature:** F-146 – Structured Settings  
**Preferred option:** 🅰️ (**recommended**) Option A – Spec first, then small PRs  

**Question**  
The prototype is one large branch. How should it be reviewed?

---

#### 🅰️ (**recommended**) Option A – Spec first, then small PRs
- **Idea:** This spec as the first PR, then the increments of [plan.md](plan.md) one by one.
- **Spec impact:** None.
- **Pros:**  
  - ✅ Each PR can be reviewed and reverted alone  
- **Cons:**  
  - ❌ Old and new rows live side by side for a while  

---

#### 🅱️ Option B – One PR
- **Idea:** Everything at once.
- **Spec impact:** None.
- **Pros:**  
  - ✅ No state in between  
- **Cons:**  
  - ❌ Hard to review  

---

**Next action**  
Maintainer to choose.
