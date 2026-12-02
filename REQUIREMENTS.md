# Requirements and acceptance

## What this project is

A simple calculator in the browser: addition, subtraction, multiplication, and division, including decimals. Dividing by zero does not crash. It shows a clear error, and the next entry can continue.

Core calculation logic lives in `src/calc/engine.ts` and is covered by automated tests.

## How we know this work is done

- The four operations, decimal handling (including `0.1 + 0.2 = 0.3`), and safe division by zero are implemented and tested.
- `npm run check` passes locally. That command runs lint (ESLint), typecheck (`tsc --noEmit`), and tests (Vitest).
- `.github/workflows/ci.yml` runs the same `npm run check` command on pull requests and on `main`. The check is named "lint, typecheck, and test".
- The pull request checks for that workflow are green.
- The calculator UI is usable on a laptop and on a phone.
- GitHub Pages is configured to publish the built site to https://leolitao.github.io/simple-calculator/.
- The install, check, and Pages instructions in the README match the scripts and workflow in the repository.
- Pull requests stay unmerged unless CI is green. See [CONTRIBUTING.md](CONTRIBUTING.md).
