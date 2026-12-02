# Contributing

## Pull requests

Open pull requests against `main`.

Before opening a pull request, install dependencies and run the shared check:

```bash
npm install
npm run check
```

`npm run check` includes lint, typecheck, test, and build. GitHub Actions runs that same command on every pull request and on every push to `main` (see `.github/workflows/ci.yml`).

A required check name must match the CI job name exactly (currently "lint, typecheck, and test").

Before committing to branch-protection gates or GitHub Pages, first confirm repository visibility and the GitHub plan, because GitHub Free private repositories cannot use branch protection or Pages.

Do not merge a pull request unless CI is green. A failing lint, typecheck, test, or build means the pull request is not ready to merge.

Merging is a manual step after CI is green.
