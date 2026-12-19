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

declare module 'virtual:component-api/*' {
  import type { ApiPart } from '~/types/api'

  const api: ApiPart[]
  export default api
}
