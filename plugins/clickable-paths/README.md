# clickable-paths

**English** · [Español](README.es.md)

A Claude Code mod: the file paths and URLs in Claude's replies become real links. Ctrl+click one (Cmd+click on macOS) and the file opens with its own app: the `.docx` in Word, the `.mp4` in your video player, the page in your browser. No more copying a path into Explorer by hand.

```text
● I saved the report in C:\Users\you\Reports\Q4 report.docx
                        └─ Ctrl+click opens it in Word
```

What becomes a link:

- Absolute paths, in backticks or not: `C:\Users\you\demo.mp4`, `D:/videos/demo.mp4`, `/home/you/notes.md`, `/Users/you/notes.md`, `~/notes.md`. A bare Unix path needs two segments (`/etc/hosts`), so `/help` stays text.
- Relative paths in backticks, resolved against the session's folder: `src/app/main.ts:42` opens `src/app/main.ts`.
- Markdown links whose target is a path: `[the report](C:\Reports\q4.docx)`.
- URLs.

Fenced code blocks are left as they are, and so is prose without paths.

## Install

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install clickable-paths@drac
```

## Requirements

A terminal that opens OSC 8 hyperlinks: Windows Terminal, VS Code's terminal, iTerm2, Ghostty, WezTerm or kitty. Nothing else to install.

macOS Terminal.app doesn't draw OSC 8 links. There Claude Code writes the address after the path, `/etc/hosts (file:///etc/hosts)`, and Terminal.app opens it with Cmd+double-click or right-click → Open URL.

## How it works

A `ui.render` hook on `AssistantMessage` rewrites the reply's markdown before Claude Code draws it, turning each path into a `file:///` link. Claude Code then draws those links as OSC 8 hyperlinks, which the terminal opens on Ctrl+click. Only the drawing changes: the stored message, `/copy` and what the model reads stay as they were.

## Development

```bash
claude plugin validate .
claude plugin test .
```

MIT © Marc Mayol
