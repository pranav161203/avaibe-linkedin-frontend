// The app works for any company and market (Settings → Market). A country, time zone or currency written into the
// code would quietly assume one market again: it belongs in the company's market profile (useMarket, lib/market.ts).
// Part of `npm run check`; the server has the same rule (core/tests/test_architecture.py).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const WORDS = /\b(UAE|Asia\/Dubai|AED)\b/
const ALLOWED = {
  'src/lib/countries.ts': 'the country list: names, dialling codes and currencies of every country offered',
}

const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]))
const problems = []
for (const f of files('src').filter((f) => /\.(ts|tsx)$/.test(f))) {
  const rel = relative('.', f).split(sep).join('/')
  if (rel in ALLOWED) continue
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (WORDS.test(line)) problems.push(`${rel}:${i + 1}: ${line.trim().slice(0, 100)}`)
    })
}
if (problems.length) {
  console.error(`A fixed market in the code; use the market profile (lib/market.ts, useMarket):\n${problems.join('\n')}`)
  process.exit(1)
}
