# Requirements and acceptance

## What this project is

A simple calculator in the browser: addition, subtraction, multiplication, and division, including decimals. Dividing by zero does not crash. It shows a clear error, and the next entry can continue.

Core calculation logic lives in `src/calc/engine.ts` and is covered by automated tests.

## How we know this work is done

- The four operations, decimal handling (including `0.1 + 0.2 = 0.3`), and safe division by zero are implemented and tested.
- `npm run check` passes locally. That command includes lint, typecheck, test, and build.
- `.github/workflows/ci.yml` runs `npm run check` on pull requests and on `main`. A required check name must match the CI job name exactly (currently "lint, typecheck, and test").
- Before committing to branch-protection gates or GitHub Pages, first confirm repository visibility and the GitHub plan, because GitHub Free private repositories cannot use branch protection or Pages.
- The pull request checks for that workflow are green.
- The calculator UI is usable on a laptop and on a phone.
- GitHub Pages is configured to publish the built site to https://leolitao.github.io/simple-calculator/.
- The install, check, and Pages instructions in the README match the scripts and workflow in the repository.
- Pull requests stay unmerged unless CI is green. See [CONTRIBUTING.md](CONTRIBUTING.md).
