export interface NavItem {
  label: string
  to?: string
}

export interface NavSection {
  title: string
  items: NavItem[]
}

const components = [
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
]

const ready = new Set(['Select'])

export const slugify = (label: string) => label.toLowerCase().replace(/\s+/g, '-')

export const componentNav: NavItem[] = components.map((label) => ({
  label,
  to: ready.has(label) ? `/components/${slugify(label)}` : undefined,
}))

export const navigation: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Introduction', to: '/' },
      { label: 'Installation', to: '/guides/installation' },
    ],
  },
  {
    title: 'Guides',
    items: [{ label: 'Styling' }, { label: 'SSR and Nuxt' }, { label: 'Layering' }],
  },
  { title: 'Components', items: componentNav },
]
