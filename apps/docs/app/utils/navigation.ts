export interface NavItem {
  label: string
  to?: string
}

export interface NavSection {
  title: string
  items: NavItem[]
}

// An entry links to its page as soon as `pages/<section>/<slug>.vue` exists; until then it is
// listed as pending.
const pages = new Set(
  Object.keys(import.meta.glob('../pages/{components,guides,utilities}/*.vue')).map((file) =>
    file.replace(/^\.\.\/pages/, '').replace(/\.vue$/, ''),
  ),
)

export const slugify = (label: string) =>
  label
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/\s+/g, '-')

function entries(section: string, labels: string[]): NavItem[] {
  return labels.map((label) => {
    const path = `/${section}/${slugify(label)}`
    return { label, to: pages.has(path) ? path : undefined }
  })
}

export const componentNav = entries('components', [
  'Accordion',
  'Alert Dialog',
  'Autocomplete',
  'Avatar',
  'Button',
  'Checkbox',
  'Checkbox Group',
  'Collapsible',
  'Combobox',
  'Context Menu',
  'Dialog',
  'Drawer',
  'Field',
  'Fieldset',
  'Form',
  'Input',
  'Listbox',
  'Menu',
  'Menubar',
  'Meter',
  'Navigation Menu',
  'Number Field',
  'OTP Field',
  'Password Field',
  'Popover',
  'Preview Card',
  'Progress',
  'Radio',
  'Scroll Area',
  'Select',
  'Separator',
  'Slider',
  'Switch',
  'Tabs',
  'Toast',
  'Toggle',
  'Toggle Group',
  'Toolbar',
  'Tooltip',
])

export const navigation: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Introduction', to: '/' },
      { label: 'Installation', to: '/guides/installation' },
    ],
  },
  { title: 'Guides', items: entries('guides', ['Styling', 'SSR and Nuxt', 'Layering']) },
  { title: 'Components', items: componentNav },
  {
    title: 'Utilities',
    items: entries('utilities', ['CSP Provider', 'Direction Provider', 'mergeProps', 'useRender']),
  },
]
