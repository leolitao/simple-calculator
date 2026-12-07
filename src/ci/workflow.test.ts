import packageJsonText from '../../package.json?raw'
import ciWorkflow from '../../.github/workflows/ci.yml?raw'
import pagesWorkflow from '../../.github/workflows/pages.yml?raw'
import { describe, expect, it } from 'vitest'

type WorkflowJob = {
  id: string
  name: string
  needs: string[]
  /** Job-level `if`. Empty when the job has no condition and always runs. */
  if: string
  runScripts: string[]
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function parseNeeds(value: string): string[] {
  const trimmed = value.trim()
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim()
    if (inner === '') return []
    return inner
      .split(',')
      .map((item) => unquote(item))
      .filter((item) => item !== '')
  }
  return [unquote(trimmed)]
}

/** Reads job ids, names, `needs`, `if`, and `run` scripts from a GitHub Actions workflow. */
function workflowJobs(yaml: string): WorkflowJob[] {
  const lines = yaml.split(/\r?\n/)
  const jobsStart = lines.findIndex((line) => /^jobs:\s*$/.test(line))
  if (jobsStart < 0) {
    throw new Error('workflow has no jobs block')
  }

  const jobs: WorkflowJob[] = []
  let current: WorkflowJob | null = null
  let jobNamed = false
  let readingNeeds = false
  let runBlockIndent: number | null = null

  for (const line of lines.slice(jobsStart + 1)) {
    if (/^\S/.test(line)) break

    const jobHeader = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line)
    if (jobHeader) {
      runBlockIndent = null
      readingNeeds = false
      jobNamed = false
      current = {
        id: jobHeader[1],
        name: jobHeader[1],
        needs: [],
        if: '',
        runScripts: [],
      }
      jobs.push(current)
      continue
    }

    if (!current) continue

    if (runBlockIndent !== null) {
      const content = line.trim()
      if (content === '' || content.startsWith('#')) continue
      const indent = line.match(/^ */)?.[0].length ?? 0
      if (indent > runBlockIndent) {
        const last = current.runScripts.length - 1
        current.runScripts[last] = `${current.runScripts[last]}\n${content}`
        continue
      }
      runBlockIndent = null
    }

    if (readingNeeds) {
      const item = /^ {6}-\s+(.*?)\s*$/.exec(line)
      if (item) {
        current.needs.push(unquote(item[1]))
        continue
      }
      readingNeeds = false
    }

    const needsField = /^ {4}needs:\s*(.*?)\s*$/.exec(line)
    if (needsField) {
      const value = needsField[1]
      if (
        value === '' ||
        value === '|' ||
        value === '|-' ||
        value === '>' ||
        value === '>-'
      ) {
        readingNeeds = true
      } else {
        current.needs = parseNeeds(value)
      }
      continue
    }

    const nameField = /^ {4}name:\s*(.*?)\s*$/.exec(line)
    if (nameField && !jobNamed) {
      current.name = unquote(nameField[1])
      jobNamed = true
      continue
    }

    const ifField = /^ {4}if:\s*(.*?)\s*$/.exec(line)
    if (ifField) {
      current.if = unquote(ifField[1])
      continue
    }

    const runField = /^ {8}run:\s*(.*?)\s*$/.exec(line)
    if (!runField) continue
    const value = runField[1]
    if (value === '|' || value === '|-' || value === '>' || value === '>-') {
      current.runScripts.push('')
      runBlockIndent = 8
      continue
    }
    current.runScripts.push(unquote(value))
  }

  return jobs
}

describe('repository checks', () => {
  it('includes npm run build in the package.json check script', () => {
    const packageJson = JSON.parse(packageJsonText) as {
      scripts?: { check?: string }
    }
    expect(packageJson.scripts?.check ?? '').toContain('npm run build')
  })

  it('runs npm run check from the CI workflow', () => {
    const jobs = workflowJobs(ciWorkflow)
    const scripts = jobs.flatMap((job) => job.runScripts)
    expect(scripts).toContain('npm run check')
  })

  it('names the CI job exactly "lint, typecheck, and test"', () => {
    const jobs = workflowJobs(ciWorkflow)
    expect(jobs.map((job) => job.name)).toContain('lint, typecheck, and test')
  })
})

describe('pages workflow dependencies', () => {
  it('runs build site after the pages prerequisites job', () => {
    const jobs = workflowJobs(pagesWorkflow)
    const prerequisites = jobs.find((job) => job.id === 'prerequisites')
    const build = jobs.find((job) => job.id === 'build')

    expect(prerequisites?.name).toBe('pages prerequisites')
    expect(build?.name).toBe('build site')
    expect(build?.needs).toEqual(['prerequisites'])
  })

  it('runs deploy after prerequisites and build', () => {
    const jobs = workflowJobs(pagesWorkflow)
    const deploy = jobs.find((job) => job.id === 'deploy')

    expect(deploy?.name).toBe('deploy GitHub Pages')
    expect(deploy?.needs).toEqual(['prerequisites', 'build'])
  })

  it('runs deploy only on a push to main and skips it on pull requests', () => {
    const jobs = workflowJobs(pagesWorkflow)
    const deploy = jobs.find((job) => job.id === 'deploy')

    expect(deploy?.if).toBe(
      "github.event_name != 'pull_request' && github.ref == 'refs/heads/main'",
    )
  })
})
