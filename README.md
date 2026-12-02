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

Run lint, typecheck, and tests with one command:

```bash
npm run check
```

That command wraps:

| Command | What it runs |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |

The arithmetic and the calculator state machine live in `src/calc/engine.ts`. Tests for the four operations, decimals, and division by zero are in `src/calc/engine.test.ts`.

## GitHub Pages

The site is published from `main` by [`.github/workflows/pages.yml`](.github/workflows/pages.yml). After that workflow deploys, open the calculator at:

https://leolitao.github.io/simple-calculator/

To preview the production build locally:

```bash
npm run build
npm run preview
```

`npm run preview` serves the built app at http://localhost:43123/.

## Pull requests

Do not merge a pull request unless CI is green. Continuous integration runs `npm run check` on pull requests and on `main`. Details are in [CONTRIBUTING.md](CONTRIBUTING.md).
