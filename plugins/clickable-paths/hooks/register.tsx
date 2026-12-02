import type { EngineInterface, Register } from 'claude-code'

// Absolute Windows (C:\… or C:/…) or Unix (/…, ~/…) path, with an optional :line(:col).
const ABS = String.raw`(?:[A-Za-z]:[\\/]|~[\\/]|/)`
// Relative path with at least one slash and an extension (src/app/main.ts).
const REL = String.raw`(?:\.{1,2}[\\/])?[\w.@-]+(?:[\\/][\w.@ -]+)*[\\/][\w@ -][\w.@ -]*\.[A-Za-z0-9]{1,8}`
const LINE = String.raw`(?::\d+(?::\d+)?)?`

const IS_URL = /^(https?|file):\/\/\S+$/i
const IS_ABS = new RegExp(String.raw`^${ABS}[^\r\n<>"|*?]*${LINE}$`)
const IS_REL = new RegExp(String.raw`^${REL}${LINE}$`)
// Outside code spans only absolute paths without spaces count, so plain prose is left alone.
// A Unix one (/etc/hosts, /Users/marc/a.mp4) needs two segments, so /help or a lone «/» stays text.
const BARE_ABS = /(^|[\s("'«])((?:[A-Za-z]:[\\/]|~[\\/]|\/(?=[^\s/<>"'`|*?»)\]]+\/[^\s/<>"'`|*?»)\].,;:!?]))[^\s<>"'`|*?»)\]]*[^\s<>"'`|*?»)\].,;:!?])/g
const BARE_URL = /(^|[\s(«])(https?:\/\/[^\s<>`»)\]]*[^\s<>`»)\].,;:!?'"])/g
const MD_LINK = /\]\(([^)\s]+)\)/g
const BACKSLASH = String.fromCharCode(92)

const stripLine = (p: string) => p.replace(/:\d+(?::\d+)?$/, '')

/** Turns a path (absolute, or relative to the cwd) into a file:/// URL. */
const toFileUrl = (raw: string, cwd: string, home: string): string => {
  let p = stripLine(raw.trim()).split(BACKSLASH).join('/')
  if (p.startsWith('~/')) p = home.split(BACKSLASH).join('/') + p.slice(1)
  if (!/^[A-Za-z]:\//.test(p) && !p.startsWith('/')) {
    p = `${cwd.split(BACKSLASH).join('/').replace(/\/+$/, '')}/${p}`
  }
  const enc = p
    .split('/')
    .map(s => (/^[A-Za-z]:$/.test(s) ? s : encodeURIComponent(s)))
    .join('/')
  return /^[A-Za-z]:/.test(p) ? `file:///${enc}` : `file://${enc}`
}

const hrefFor = (target: string, cwd: string, home: string): string | undefined => {
  const t = target.trim()
  if (IS_URL.test(t)) return t
  if (IS_ABS.test(t) || IS_REL.test(t)) return toFileUrl(t, cwd, home)
  return undefined
}

const escapeLabel = (s: string) => s.replace(/([\\[\]_*])/g, '\\$1')

/** Turns the paths and URLs in a reply into links, leaving fenced code blocks alone. */
export const linkify = (text: string, cwd: string, home: string): string => {
  const parts = text.split(/(^ {0,3}(?:```|~~~)[^\n]*\n[\s\S]*?^ {0,3}(?:```|~~~)[ \t]*$)/m)
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part // fenced code block: as is
      // Markdown links whose target is a path: [x](C:/a/b.md) → file:///
      part = part.replace(MD_LINK, (all, dest: string) => {
        if (/^[a-z][a-z0-9+.-]*:\/\//i.test(dest) || dest.startsWith('#')) return all
        const href = hrefFor(dest, cwd, home)
        return href ? `](${href})` : all
      })
      // Split inline code spans from the rest.
      const bits = part.split(/(`[^`\n]+`)/)
      return bits
        .map((bit, j) => {
          if (j % 2 === 1) {
            const prev = bits[j - 1] ?? ''
            const after = bits[j + 1] ?? ''
            if (prev.endsWith('[') && after.startsWith('](')) return bit // already a link
            const href = hrefFor(bit.slice(1, -1), cwd, home)
            return href ? `[${bit}](${href})` : bit
          }
          return bit
            .replace(BARE_ABS, (_m, pre: string, p: string) =>
              `${pre}[${escapeLabel(p)}](${toFileUrl(p, cwd, home)})`)
            .replace(BARE_URL, (all, pre: string, url: string, off: number, src: string) =>
              src.slice(0, off + pre.length).endsWith('](') || src.slice(0, off + pre.length).endsWith('[')
                ? all
                : `${pre}[${url}](${url})`)
        })
        .join('')
    })
    .join('')
}

let cwd = ''
let home = ''
let platform = 'unknown'

async function prepare($: EngineInterface): Promise<void> {
  if (cwd !== '') return
  platform = (await $.session.info()).platform ?? 'unknown'
  cwd = await $.session.cwd()
  const r = await $.process.run(platform === 'windows'
    ? ['cmd.exe', '/d', '/c', 'echo %USERPROFILE%']
    : ['sh', '-c', 'printf %s "$HOME"'])
  home = r.stdout.trim()
}

export const register: Register = on => {
  cwd = ''

  on('session.start', async ($, e, next) => {
    await prepare($).catch(() => undefined)
    return next(e)
  })

  // Paths and URLs become real (OSC 8) links: Ctrl+click (Cmd+click on macOS) opens them.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (e.surface !== 'terminal') return next(e)
    await prepare($).catch(() => undefined)
    const text = linkify(e.props.text, cwd, home)
    if (text === e.props.text) return next(e)
    return next({ ...e, props: { ...e.props, text } })
  })
}
