# Contributing

## Pull requests

Open pull requests against `main`.

Before opening a pull request, install dependencies and run the shared check:

```bash
npm install
npm run check
```

`npm run check` runs lint, typecheck, and tests. GitHub Actions runs that same command on every pull request and on every push to `main` (see `.github/workflows/ci.yml`).

Do not merge a pull request unless CI is green. A failing lint, typecheck, or test check means the pull request is not ready to merge.

Merging is a manual step after CI is green.
