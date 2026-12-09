import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On, SessionContextBreakdown } from 'claude-code'

// 200k window, auto-compact at 167k (83.5%); the last response read 116k (58%).
const WINDOW = 200000
const TOKENS = 116000

type World = {
  model: string
  window: number
  /** /context's window, the one Claude Code compacts against. */
  limit: number
  threshold: number
  tokens: number | undefined
}

function world (on: On, w: World) {
  mock.clock(on, { now: 0 })
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('session.model', () => ({ value: w.model }))
  on('session.usage', (_, e) => {
    // Only the fields the bar reads.
    const breakdown = {
      totalTokens: 30000,
      rawMaxTokens: w.limit,
      isAutoCompactEnabled: true,
      autoCompactThreshold: w.threshold
    } as unknown as SessionContextBreakdown
    const percent = w.tokens === undefined ? undefined : Math.round((w.tokens / w.window) * 100)
    return {
      value: {
        startedAt: 0,
        context: { window: w.window, tokens: w.tokens, percent, ...(e.breakdown ? { breakdown } : {}) },
        rateLimits: []
      }
    }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{''}</Text>
  })
}

const sonnet = (tokens: number | undefined): World =>
  ({ model: 'claude-sonnet', window: WINDOW, limit: WINDOW, threshold: 167000, tokens })

const FOOTER = {
  plugin: 'context-bar',
  component: 'SessionMode',
  props: { modes: [] },
  viewport: { columns: 160, rows: 40 }
} as const

async function footer ($: Engine, surface: 'terminal' | 'desktop') {
  const ui = await $.ui.mount({ ...FOOTER, surface })
  const text = (await ui.findAll({ type: 'Text' })).map(t => t.text).join('')
  await ui.unmount()
  return text
}

async function measure ($: Engine, w: World) {
  const percent = w.tokens === undefined ? undefined : Math.round((w.tokens / w.window) * 100)
  await $.session.measure({ context: { window: w.window, tokens: w.tokens, percent }, rateLimits: [], changed: ['context'] })
}

test('the bar, the mark where auto-compact runs, and its %', async ($, on) => {
  const w = sonnet(TOKENS)
  world(on, w)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: false })
  await measure($, w)

  for (const surface of ['terminal', 'desktop'] as const) {
    // 12 cells: 58% fills 7, the mark sits at cell 10 (83.5%)
    expect(await footer($, surface)).toBe('ctx ━━━━━━━───┃─ 58% · compact 84% of 200k')
  }
})

test('before the first response it shows the local count with ~', async ($, on) => {
  const w = sonnet(undefined)
  world(on, w)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: false })
  await measure($, w)

  expect(await footer($, 'terminal')).toBe('ctx ━━────────┃─ ~15% · compact 84% of 200k')
})

test('it measures against the window Claude Code compacts against, not the model\'s', async ($, on) => {
  // A 1M model whose compaction window is 400k: 116k is 29% of it, not 12%.
  const w: World = { model: 'claude-opus[1m]', window: 1_000_000, limit: 400_000, threshold: 367_000, tokens: TOKENS }
  world(on, w)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: false })
  await measure($, w)

  expect(await footer($, 'terminal')).toBe('ctx ━━━────────┃ 29% · compact 92% of 400k')
})

test('a model change reads the limit again', async ($, on) => {
  const w = sonnet(TOKENS)
  world(on, w)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: false })
  await measure($, w)
  expect(await footer($, 'terminal')).toBe('ctx ━━━━━━━───┃─ 58% · compact 84% of 200k')

  // /model to one with a 1M window: same tokens, a quarter of the bar or less.
  Object.assign(w, { model: 'claude-opus[1m]', window: 1_000_000, limit: 1_000_000, threshold: 967_000 })
  await measure($, w)
  expect(await footer($, 'terminal')).toBe('ctx ━──────────┃ 12% · compact 97% of 1M')
})

test('a narrow terminal keeps the % alone', async ($, on) => {
  const w = sonnet(TOKENS)
  world(on, w)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: false })
  await measure($, w)

  const ui = await $.ui.mount({ ...FOOTER, surface: 'terminal', viewport: { columns: 36, rows: 40 } })
  expect((await ui.findAll({ type: 'Text' })).map(t => t.text).join('')).toBe('ctx 58%')
  await ui.unmount()
})
