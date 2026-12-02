import { expect, test } from 'claude-code/testing'
import { linkify } from './register'

const BS = String.fromCharCode(92)
const win = (p: string) => p.split('/').join(BS)

test('paths and URLs become links; fenced code is left alone', () => {
  const text = [
    `Informe en \`${win('C:/Users/marc/Informe final.docx')}\` y vídeo en ${win('D:/videos/demo.mp4')}.`,
    'Cambié `src/app/main.ts:42`. Más info en https://example.com/doc.',
    '```',
    win('C:/no/tocar.txt'),
    '```',
  ].join('\n')
  const out = linkify(text, win('C:/proyecto'), win('C:/Users/marc'))
  expect(out).toContain('](file:///C:/Users/marc/Informe%20final.docx)')
  expect(out).toContain('](file:///D:/videos/demo.mp4)')
  expect(out).toContain('[`src/app/main.ts:42`](file:///C:/proyecto/src/app/main.ts)')
  expect(out).toContain('[https://example.com/doc](https://example.com/doc)')
  expect(out).toContain('```\n' + win('C:/no/tocar.txt') + '\n```')
})

test('text without paths is unchanged', () => {
  expect(linkify('Hola, ya está hecho.', 'C:', 'C:')).toBe('Hola, ya está hecho.')
})

test('macOS: bare Unix paths, ~/ and spaces; slash commands and y/o stay text', () => {
  const text = [
    'Abre /etc/hosts o /Users/marc/Movies/demo.mp4, y también ~/Documents/nota.md.',
    'Informe en `/Users/marc/Informe final.docx` y `docs/guia.md:3`.',
    'Usa /help y/o /plugins, o https://example.com/a/b.',
  ].join('\n')
  const out = linkify(text, '/Users/marc/proyecto', '/Users/marc')
  expect(out).toContain('[/etc/hosts](file:///etc/hosts)')
  expect(out).toContain('[/Users/marc/Movies/demo.mp4](file:///Users/marc/Movies/demo.mp4),')
  expect(out).toContain('](file:///Users/marc/Documents/nota.md).')
  expect(out).toContain('[`/Users/marc/Informe final.docx`](file:///Users/marc/Informe%20final.docx)')
  expect(out).toContain('[`docs/guia.md:3`](file:///Users/marc/proyecto/docs/guia.md)')
  expect(out).toContain('Usa /help y/o /plugins, o [https://example.com/a/b](https://example.com/a/b).')
})
