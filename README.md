# METIS

**An interactive study planner for university students.** Lay out your modules semester by semester, drag them around, and always see where you stand on ECTS credits — per semester, per category, and for your whole degree.

**▶ Live:** https://simonstockinger.github.io/METIS/

> **Metis** (/ˈmiːtɪs/; Ancient Greek: Μῆτις, "wisdom", "skill", "craft") was the pre-Olympian goddess of wisdom, counsel and deep thought.
> — [Wikipedia](https://en.wikipedia.org/wiki/Metis_(mythology))

The app's interface is in German and ships with templates for degree programmes at KIT, but works for any ECTS-based study programme.

---

## Contents

- [Features](#features)
- [Using METIS](#using-metis)
- [Templates](#templates)
- [Your data](#your-data)
- [Development](#development)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

**Planning**
- Grid of **semesters × categories** (e.g. *Mathematik*, *Wahlbereich*) holding your modules
- **Drag & drop** modules between semesters and categories, and reorder them within a cell
- Mark modules as **passed** or **planned**, and switch the totals between the two views
- Add, edit and delete modules, categories and semesters; **double-click** a module or semester name to rename it in place

**Progress tracking**
- ECTS per semester, a running total, and a total for the whole plan
- Each category shows its credits against its requirement — a fixed number (`18`) or a range (`38 - 45`) — colour-coded as *not yet reached* (orange) or *fulfilled* (green)
- Optional **degree target** (e.g. 180 ECTS) with a progress bar

**Comfort**
- **Undo / redo** for every change (`Ctrl+Z` / `Ctrl+Shift+Z`), plus a *Rückgängig* button after deletions
- **Autosave** in your browser — reloading the page keeps your plan
- **Templates** for common degree programmes, and **import / export** as JSON files
- Getting-started guide for empty plans; view settings are remembered

---

## Using METIS

1. **Start a plan.** On first visit, click **Vorlage laden** and pick your programme — or build your own: add semesters and categories, then modules.
2. **Add modules** with **+ Modul hinzufügen** (name, ECTS, semester, category).
3. **Arrange them** by dragging cards. A blue line shows where a card will land. On touch devices, press and hold a card to pick it up.
4. **Track progress.** Click the status icon on a card to toggle *planned* (orange `!`) / *passed* (green ✓). Use **Anzeige: Geplant / Bestanden** to choose which modules count towards the totals, and set **Ziel** to your degree's total ECTS.
5. **Back it up.** **Plan speichern** downloads your plan as `METIS-Studienplan-<date>.json`; **Plan Laden → Von Datei laden** brings it back, e.g. on another device.

| Action | How |
|---|---|
| Edit a module | ✎ on the card, or double-click its name to rename |
| Rename a semester | Double-click its name (clear it to restore "Semester N") |
| Edit / delete a category | Hover the column header → ✎ |
| Delete a semester | Hover the semester name → ✕ |
| Undo / redo | `Ctrl+Z` / `Ctrl+Shift+Z` or `Ctrl+Y` (`⌘` on macOS), or ↶ ↷ in the toolbar |
| Start over | **Neuer Plan** (undoable) |

---

## Templates

Bundled templates live in [`src/assets/templates/`](src/assets/templates/) and appear automatically in the *Plan Laden* dialog, sorted by file name (an `_` prefix sorts a file first).

| Template | Status |
|---|---|
| Informatik – Bachelor | Complete |
| Computational and Data Science – Bachelor | Placeholder (copy of Informatik, modules still to be filled in) |
| Mathematik – Bachelor | Placeholder (copy of Informatik, modules still to be filled in) |
| Leer – Bachelor / Master | Empty plans with semesters only |

**Adding a template:** the easiest way is to build the plan in the app, click **Plan speichern**, and drop the exported file into `src/assets/templates/`. The file name becomes the template's name.

<details>
<summary>File format (version 2)</summary>

```json
{
  "version": 2,
  "updatedAt": "2026-12-18T10:00:00.000Z",
  "plan": {
    "targetEcts": 180,
    "categories": [
      { "name": "Mathematik", "credits": "38 - 45" }
    ],
    "semesters": [
      {
        "id": "sem-1",
        "label": "Semester 1",
        "order": 1,
        "modulesByCategory": { "Mathematik": ["m-hm1"] }
      }
    ],
    "modules": {
      "m-hm1": { "id": "m-hm1", "name": "Höhere Mathematik I", "ects": 9, "category": "Mathematik", "passed": false }
    }
  }
}
```

- Categories are identified by `name`; `modulesByCategory` keys must match a category name.
- `credits` is free text: a number (`"18"`) or a range (`"38 - 45"`).
- `targetEcts` is optional.
- Files are validated on load. Version 1 files (categories as plain strings) are upgraded automatically; missing optional fields are filled in, and modules that aren't placed in any semester are dropped.

</details>

---

## Your data

METIS runs entirely in your browser — there is no server and no account.

- Your plan is stored in the browser's `localStorage` (keys `study-plan`, `metis-count-mode`, `metis-settings-open`) and never uploaded anywhere.
- It is tied to this browser and device. Clearing site data deletes it, so **export your plan** if you want a backup or want to move it to another device.
- The only external request is the header font, loaded from Google Fonts.

---

## Development

**Prerequisites:** [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (required by Vite 7) and [pnpm](https://pnpm.io/) 9+.

```bash
pnpm install
pnpm dev        # dev server at http://localhost:5173/METIS/
```

| Script | Purpose |
|---|---|
| `pnpm dev` | Start the Vite dev server with hot reload |
| `pnpm build` | Type-check (`tsc -b`) and build into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | Run ESLint |

**Tech stack:** React 19 with the React Compiler, TypeScript 5.9, Vite 7, [`@dnd-kit/core`](https://dndkit.com/) for drag & drop. No other runtime dependencies.

**Deployment:** every push to `main` builds the app and publishes it to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The app is served under `/METIS/` (set as `base` in [`vite.config.ts`](vite.config.ts)).

**Branches:** day-to-day work happens on `dev`, which is merged into `main` for releases.

---

## Project structure

The code follows a model / controller / view split:

```
src/
├── model/                  Plain data types: Module, Semester, Category, StudyPlanState
├── controller/
│   ├── state/              Reducer + actions for every plan change, undo/redo history
│   ├── selectors/          Pure calculations: ECTS totals, credit ranges
│   └── persistence/        File format (validation, migration), import/export,
│                           localStorage autosave, bundled templates
├── view/
│   ├── components/         Grid, module cards, toolbars, dialogs (forms/)
│   └── hooks/              Undo shortcuts, persisted view settings, toast notifications
├── assets/templates/       Bundled study-plan templates (JSON)
└── styles/                 Global CSS
```

How the pieces fit:
- All plan changes go through **actions** handled by a single reducer ([`reducer.ts`](src/controller/state/reducer.ts)); [`history.ts`](src/controller/state/history.ts) wraps it to provide undo/redo.
- Everything that reads a plan from outside — file import, templates, localStorage — goes through one parser, [`studyPlanDocument.ts`](src/controller/persistence/studyPlanDocument.ts), which validates and normalizes it.
- Views only render state and dispatch actions; calculations live in [`selectors/`](src/controller/selectors/).

---

## Roadmap

**Done**
- [x] Drag & drop planning with reordering
- [x] ECTS totals per semester, category and degree, with requirement tracking
- [x] Passed / planned status
- [x] Templates, JSON import / export, browser autosave
- [x] Undo / redo, inline renaming

**Planned**
- [ ] Complete the *Computational and Data Science* and *Mathematik* templates
- [ ] Desktop app via [Tauri](https://tauri.app/)
- [ ] Visual exports (PDF / PNG)
- [ ] Spreadsheet export (XLSX)

Ideas and bug reports are welcome as [GitHub issues](https://github.com/SimonStockinger/METIS/issues).

---

## License

[MIT](LICENSE) © 2026 [Simon Stockinger](https://github.com/SimonStockinger/)
