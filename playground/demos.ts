import { defineAsyncComponent, type Component } from 'vue'

export interface DemoEntry {
  /** Slug used in the URL hash, e.g. `button` for `ButtonDemo.vue`. */
  slug: string
  /** Display name, e.g. `Button`. */
  name: string
  component: Component
}

// Every `demos/<Component>Demo.vue` file is picked up automatically.
const modules = import.meta.glob<{ default: Component }>('./demos/*Demo.vue')

export const demos: DemoEntry[] = Object.entries(modules)
  .map(([path, loader]) => {
    const name = path.replace(/^.*\/(.+)Demo\.vue$/, '$1')
    return {
      slug: name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
      name,
      component: defineAsyncComponent(loader),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))
