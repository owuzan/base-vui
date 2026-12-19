export interface HighlightedSnippet {
  code: string
  lang: string
  html: string
  /** For Vue files: the site styles the template uses. */
  css?: HighlightedSnippet
}
