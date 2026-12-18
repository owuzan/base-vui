declare module '*.md?highlight' {
  import type { HighlightedSnippet } from '~/types/snippet'

  const snippets: Record<string, HighlightedSnippet>
  export default snippets
}

declare module '*.vue?highlight' {
  import type { HighlightedSnippet } from '~/types/snippet'

  const snippet: HighlightedSnippet
  export default snippet
}
