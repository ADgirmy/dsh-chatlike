// Resolve a user-selected Git commit without reading or writing the session
// workspace. The only Git use is a read-only commit metadata lookup.

import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const GIT_TIMEOUT_MS = 10_000
const GIT_MAX_OUTPUT_BYTES = 1024 * 1024

export class GitReferenceError extends Error {
  constructor(kind, message) {
    super(message)
    this.name = 'GitReferenceError'
    this.kind = kind
  }
}

function gitEnvironment() {
  return {
    ...process.env,
    GIT_OPTIONAL_LOCKS: '0',
    GIT_PAGER: 'cat',
    GIT_TERMINAL_PROMPT: '0',
    LANG: 'C',
    LC_ALL: 'C',
    PAGER: 'cat',
  }
}

function runGit(args) {
  return new Promise((resolvePromise, reject) => {
    execFile('git', args, {
      encoding: 'utf8',
      env: gitEnvironment(),
      maxBuffer: GIT_MAX_OUTPUT_BYTES,
      timeout: GIT_TIMEOUT_MS,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      if (error) {
        if (error.code === 'ENOENT') {
          reject(new GitReferenceError('unavailable', 'Git is not available on this host.'))
          return
        }
        if (error.killed) {
          reject(new GitReferenceError('timeout', 'Git did not answer in time.'))
          return
        }
        const detail = String(stderr || error.message || '')
          .trim()
          .split(/\r?\n/u)[0]
          .slice(0, 300)
        reject(new GitReferenceError('invalid', detail || 'The Git repository or commit could not be resolved.'))
        return
      }
      resolvePromise(stdout)
    })
  })
}

/**
 * Resolve an arbitrary local Git repository and commit-ish to its full commit
 * hash plus display metadata. No session workspace relationship is checked.
 */
export async function resolveGitReference({ repo, commit }) {
  if (typeof repo !== 'string' || repo.trim() === '') {
    throw new GitReferenceError('invalid', 'repo must be a non-empty path')
  }
  if (typeof commit !== 'string' || commit.trim() === '') {
    throw new GitReferenceError('invalid', 'commit must be a non-empty commit id')
  }
  const repoPath = resolve(repo.trim())
  const revision = commit.trim()
  const stdout = await runGit([
    '--no-pager',
    '-C',
    repoPath,
    'show',
    '-s',
    '--format=%H%x00%s%x00%ct',
    '--end-of-options',
    `${revision}^{commit}`,
  ])
  const text = stdout.replace(/\r?\n$/u, '')
  const parts = text.split('\0')
  const seconds = parts.pop()
  const fullCommit = parts.shift()
  const subject = parts.join('\0')
  if (typeof fullCommit !== 'string' || !/^[0-9a-f]+$/iu.test(fullCommit)
    || seconds === undefined || !/^-?\d+$/u.test(seconds)) {
    throw new GitReferenceError('invalid', 'Git returned an unexpected commit description.')
  }
  const committedAt = Number(seconds) * 1000
  if (!Number.isFinite(committedAt)) {
    throw new GitReferenceError('invalid', 'Git returned an invalid commit time.')
  }
  return { repo: repoPath, commit: fullCommit, subject, committedAt }
}

/**
 * Find local Git repositories for prefilling the add-reference form. The
 * session workspace itself wins when it is inside a repository; otherwise
 * immediate child repositories are returned. This is only a convenience and
 * never restricts which repository a reference may use.
 */
export async function findWorkspaceGitRepos(workspace) {
  if (typeof workspace !== 'string' || workspace.trim() === '') return []
  const root = resolve(workspace.trim())
  const repos = []
  const add = (path) => {
    const normalized = resolve(path)
    if (!repos.includes(normalized)) repos.push(normalized)
  }
  if (existsSync(join(root, '.git'))) add(root)
  try {
    const top = (await runGit(['--no-pager', '-C', root, 'rev-parse', '--show-toplevel'])).trim()
    if (top !== '') add(top)
  } catch {
    // The workspace may simply not be a Git repository; fall back to child repos.
  }
  if (repos.length > 0) return repos.sort((left, right) => left.localeCompare(right))
  let entries
  try {
    entries = await readdir(root, { withFileTypes: true })
  } catch {
    return []
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const child = join(root, entry.name)
    if (existsSync(join(child, '.git'))) add(child)
  }
  return repos.sort((left, right) => left.localeCompare(right))
}
