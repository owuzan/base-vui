import { createSSRApp } from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'
import { fixtures } from './fixtures'

export interface SSRResult {
  html: string
  teleports: Record<string, string>
  warnings: string[]
}

export async function renderFixture(name: string): Promise<SSRResult> {
  const load = fixtures[name]
  if (!load) throw new Error(`Unknown SSR fixture: ${name}`)
  const { default: component } = await load()
  const warnings: string[] = []
  const app = createSSRApp(component)
  app.config.warnHandler = (message) => warnings.push(message)
  const context: SSRContext = {}
  const html = await renderToString(app, context)
  return { html, teleports: { ...(context.teleports ?? {}) }, warnings }
}
