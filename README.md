# simple-calculator

A simple calculator. This repository currently holds the project skeleton and quality gates only. This change is gates-only. The calculator itself comes later.

## Requirements

What the project will be, and how we know the work is done, is in [REQUIREMENTS.md](REQUIREMENTS.md).

## Setup

Use Node.js 22.12 or newer (`.nvmrc` selects the current Node.js 22 line), then install dependencies:

```bash
npm install
```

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

## Pull requests

Do not merge a pull request unless CI is green. Continuous integration runs `npm run check` on pull requests and on `main`. Details are in [CONTRIBUTING.md](CONTRIBUTING.md).
