import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'

// Use a temporary index to publish just the compiled files without switching branches.
const output = resolve('dist-pages')
if (readdirSync(output).sort().join(',') !== '.nojekyll,assets,index.html,sto.svg')
  throw new Error('Unexpected build output. Check dist-pages before deploying.')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const dir = git('rev-parse', '--absolute-git-dir')
const source = git('rev-parse', '--short', 'HEAD')
const dst = 'refs/heads/gh-pages'
const tip = git('ls-remote', '--heads', 'origin', dst).split(/\s+/)[0]
if (tip) git('fetch', 'origin', dst)
const temp = mkdtempSync(join(tmpdir(), 'sto-pages-'))
try {
  const env = { ...process.env, GIT_DIR: dir, GIT_WORK_TREE: output, GIT_INDEX_FILE: join(temp, 'index') }
  const stage = (...args) => execFileSync('git', args, { cwd: output, env, encoding: 'utf8' }).trim()
  stage('read-tree', '--empty')
  stage('add', '--force', '--all', '--', '.')
  const tree = stage('write-tree')
  if (tip && git('rev-parse', tip + '^{tree}') === tree) {
    console.log('No changes to publish.')
  } else {
    const commit = git(
      'commit-tree',
      tree,
      ...(tip ? ['-p', tip] : []),
      '-m',
      'Publish STO website ' + source,
    )
    git('push', 'origin', commit + ':' + dst)
    console.log('Published gh-pages', commit)
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
