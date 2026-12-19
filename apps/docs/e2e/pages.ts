import { readdirSync } from 'node:fs'

/** Every documentation page, read from `app/pages` so a new page is checked as soon as it exists. */
export const docPages = readdirSync(new URL('../app/pages', import.meta.url), { recursive: true })
  .map(String)
  .filter((file) => /^(overview|components|guides|utilities)\/[\w-]+\.vue$/.test(file))
  .map((file) => `/${file.replace(/(\/index)?\.vue$/, '')}`)
  .sort()
