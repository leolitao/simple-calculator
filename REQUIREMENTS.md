# Requirements and acceptance

## What this project will be

A simple calculator. The calculator behavior and interface will be added in a later change, on top of the quality gates in this repository.

## This change

This pull request is gates-only. The calculator itself comes later.

## How we know this work is done

- `npm run check` passes locally. That command runs lint, typecheck, and automated tests.
- `.github/workflows/ci.yml` runs the same `npm run check` command on pull requests and on `main`.
- The pull request checks for that workflow are green.
- The install and check commands in the README match the scripts in `package.json`.
- Pull requests stay unmerged unless CI is green. See [CONTRIBUTING.md](CONTRIBUTING.md).

Calculator acceptance will be written with the later calculator change. This change is complete when the gates above pass.
