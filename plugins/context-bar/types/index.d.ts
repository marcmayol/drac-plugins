/** How full the context window is, in % of the limit Claude Code puts on it for the model in use. */
export type Fill = {
  percent: number
  /** Counted locally before the first response of this window; the next response brings the real figure. */
  isEstimate: boolean
  /** Where auto-compact runs, in % of the same window; absent when it is off. */
  compactAt?: number
  /** That limit, in tokens: /context's `rawMaxTokens` (the model's window, or a smaller compaction window). */
  window: number
} | null

declare module 'claude-code' {
  interface PluginState {
    'context-bar': { fill: Shaped<Fill> }
  }
}
