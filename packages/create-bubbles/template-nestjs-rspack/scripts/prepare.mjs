import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, encoding: 'utf8' })

// Templates can be installed inside the create-bubbles repository.
if (git.status === 0 && realpathSync.native(git.stdout.trim()) === realpathSync.native(root)) {
  const vp = fileURLToPath(new URL('bin/vp', import.meta.resolve('vite-plus/package.json')))
  const result = spawnSync(
    process.execPath,
    [vp, 'config', '--hooks-dir', '.vite-hooks', '--no-agent'],
    {
      cwd: root,
      stdio: 'inherit',
    },
  )

  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
}
