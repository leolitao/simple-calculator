# simple-calculator

A four-function calculator for decimal numbers. It runs in the browser. There is no account and no backend.

You can add, subtract, multiply, and divide. The display shows the expression being built and the current number or result. **Clear** resets everything. Dividing by zero shows **Cannot divide by zero** and leaves the calculator ready for the next entry.

Chained operations run as you go, the way a basic desk calculator does. `2 + 3 × 4` equals `20`, because `2 + 3` is completed when you press `×`.

## Setup

Use Node.js 22.12 or newer (`.nvmrc` selects the current Node.js 22 line), then install dependencies:

```bash
npm install
```

## Run locally

```bash
npm run dev
```

Open http://localhost:43123/.

Keyboard: digits, `.`, `+`, `-`, `*`, `/`, Enter or `=` for equals, Backspace to delete a digit, and Esc to clear.

## Checks

Run lint, typecheck, tests, and the production build with one command:

```bash
npm run check
```

That command wraps:

| Command | What it runs |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run build` | Vite production build |

The arithmetic and the calculator state machine live in `src/calc/engine.ts`. Tests for the four operations, decimals, and division by zero are in `src/calc/engine.test.ts`.

## GitHub Pages

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds the site and deploys it from `main`. The intended site URL is https://leolitao.github.io/simple-calculator/.

Before committing to GitHub Pages, first confirm repository visibility and the GitHub plan, because GitHub Free private repositories cannot use branch protection or Pages. Then set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. If a main Pages deploy already failed because Pages was not enabled yet, re-run that workflow from the Actions tab.

To preview the production build locally:

```bash
npm run build
npm run preview
```

`npm run preview` serves the built app at http://localhost:43123/.

## Pull requests

Do not merge a pull request unless CI is green. Continuous integration runs `npm run check` (lint, typecheck, test, and build) on pull requests and on `main`. A required check name must match the CI job name exactly (currently "lint, typecheck, and test"). Details are in [CONTRIBUTING.md](CONTRIBUTING.md).
