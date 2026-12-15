import { spawnSync } from 'node:child_process'
import console from 'node:console'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

function discover(directory, insideTests = false) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return discover(path, insideTests || entry.name === '__tests__')
    return insideTests && entry.isFile() && entry.name.endsWith('.test.ts') ? [path] : []
  })
}

const tests = discover('src').sort()
if (tests.length === 0) {
  console.error('No TypeScript tests found under src.')
  process.exitCode = 1
} else {
  const result = spawnSync(process.execPath, ['--test', '--import', 'tsx', ...tests], {
    stdio: 'inherit',
  })
  if (result.error) console.error(result.error.message)
  process.exitCode = result.status ?? 1
}
