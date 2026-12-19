import { site } from '~/site'

export interface NavItem {
  label: string
  to?: string
}

export type DocSection = 'overview' | 'components' | 'guides' | 'utilities'

/** A documentation page: the nav label is its h1, `description` its lead sentence. */
export interface DocEntry extends NavItem {
  section: DocSection
  /** Last URL segment, when the label in kebab-case is not it. */
  slug?: string
  description: string
  /** `<title>` when the label alone does not match what people search for. */
  seoTitle?: string
  /** Meta description, when the lead sentence is too short to stand alone in search results. */
  metaDescription?: string
  /** Group on the components overview page. */
  group?: ComponentGroup
}

export interface NavSection {
  title: string
  items: NavItem[]
}

export type ComponentGroup =
  'Forms and inputs' | 'Overlays and feedback' | 'Menus and navigation' | 'Display and layout'

// An entry links to its page as soon as `pages/<section>/<slug>.vue` exists; until then it is
// listed as pending.
const pages = new Set(
  Object.keys(import.meta.glob('../pages/{overview,components,guides,utilities}/*.vue')).map(
    (file) => file.replace(/^\.\.\/pages/, '').replace(/\.vue$/, ''),
  ),
)

export const slugify = (label: string) =>
  label
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/\s+/g, '-')

type EntryInput = Omit<DocEntry, 'section' | 'to'>

function entries(section: DocSection, items: EntryInput[]): DocEntry[] {
  return items.map((item) => {
    const path = `/${section}/${item.slug ?? slugify(item.label)}`
    return { ...item, section, to: pages.has(path) ? path : undefined }
  })
}

export const overviewNav = entries('overview', [
  {
    label: 'Accessibility',
    seoTitle: 'Accessibility of headless Vue components',
    description:
      'What the components handle for you, from keyboard navigation to focus and labels, and what your app still owns.',
    metaDescription: `How ${site.name} handles keyboard navigation, focus management, ARIA labels and form errors in Vue 3, and what your styles and content still need to do.`,
  },
  {
    label: 'About',
    seoTitle: `About ${site.name}: an unofficial Vue port of Base UI`,
    description: `What ${site.name} is, the principles behind it and what it needs to run.`,
    metaDescription: `${site.name} is an unofficial Vue 3 port of Base UI: headless, accessible and server-rendered components. Principles, requirements, dependencies and license.`,
  },
  {
    label: 'Base UI parity',
    slug: 'parity',
    seoTitle: 'Base UI parity and release status for Vue',
    description: `How closely each component follows Base UI, what does not apply in Vue, and the release status of ${site.name}.`,
    metaDescription: `Component-by-component parity of ${site.name} with Base UI: what matches, what was added, what does not apply in Vue, and the current release status.`,
  },
  {
    label: 'Community',
    seoTitle: `Community: get help and contribute to ${site.name}`,
    description: 'Get help, report bugs and security issues, and contribute to the project.',
    metaDescription: `Get help with ${site.name}, report bugs with a reproduction, disclose security issues privately and contribute components, tests and docs on GitHub.`,
  },
])

const forms: ComponentGroup = 'Forms and inputs'
const overlays: ComponentGroup = 'Overlays and feedback'
const menus: ComponentGroup = 'Menus and navigation'
const display: ComponentGroup = 'Display and layout'

export const componentNav = entries('components', [
  { label: 'Accordion', group: display, description: 'A set of collapsible panels with headings.' },
  {
    label: 'Alert Dialog',
    group: overlays,
    description: 'A dialog that requires a user response to proceed.',
  },
  {
    label: 'Autocomplete',
    group: forms,
    description: 'A text input that suggests matching options as you type.',
  },
  {
    label: 'Avatar',
    group: display,
    description: 'An image that represents a user or entity, with a fallback while it loads.',
  },
  {
    label: 'Button',
    group: forms,
    description:
      'A button that can be rendered as another element and stay focusable while disabled.',
  },
  {
    label: 'Checkbox',
    group: forms,
    description: 'A control that the user can toggle on and off, or show in a mixed state.',
  },
  {
    label: 'Checkbox Group',
    group: forms,
    description: 'Provides shared state to a series of checkboxes.',
  },
  {
    label: 'Collapsible',
    group: display,
    description: 'A panel whose content can be shown and hidden with a button.',
  },
  {
    label: 'Combobox',
    group: forms,
    description: 'An input combined with a list of predefined items to filter and select.',
  },
  {
    label: 'Context Menu',
    group: menus,
    description: 'A menu that appears at the pointer on right click or long press.',
  },
  {
    label: 'Dialog',
    group: overlays,
    description: 'A popup that opens on top of the page and takes focus until it is dismissed.',
  },
  {
    label: 'Drawer',
    group: overlays,
    description:
      'A panel that slides in from the edge of the screen and can be swiped away, with snap points and nesting.',
  },
  {
    label: 'Field',
    group: forms,
    description:
      'Label, describe and validate a form control, with error messages that follow its state.',
  },
  {
    label: 'Fieldset',
    group: forms,
    description: 'Group related fields under a shared legend and disable them together.',
  },
  {
    label: 'Form',
    group: forms,
    description:
      'A native form element that validates its fields together and shows errors from a server.',
  },
  {
    label: 'Input',
    group: forms,
    description: 'A native text input that tracks its state and works with Field and Form.',
  },
  {
    label: 'Listbox',
    group: forms,
    description: 'An always-visible list for selecting one or more options.',
  },
  {
    label: 'Menu',
    group: menus,
    description: 'A list of actions in a popup, opened from a button.',
  },
  {
    label: 'Menubar',
    group: menus,
    description: 'A bar of menus that gives quick access to the commands of an application.',
  },
  {
    label: 'Meter',
    group: display,
    description: 'A graphical display of a numeric value within a known range.',
  },
  {
    label: 'Navigation Menu',
    group: menus,
    description: 'A collection of links and menus for website navigation.',
  },
  {
    label: 'Number Field',
    group: forms,
    description:
      'A numeric input with increment and decrement buttons, a scrub area and locale-aware formatting.',
  },
  {
    label: 'OTP Field',
    group: forms,
    description:
      'A one-time code input split into single-character slots, with paste, autofill and keyboard navigation.',
  },
  {
    label: 'Password Field',
    group: forms,
    description: 'A password input with a button to reveal or hide its value.',
  },
  {
    label: 'Popover',
    group: overlays,
    description: 'An accessible popup anchored to a button, for content and controls.',
  },
  {
    label: 'Preview Card',
    group: overlays,
    description: 'A popup that shows a preview of a link when you hover or focus it.',
  },
  {
    label: 'Progress',
    group: display,
    description: 'Displays the status of a task that takes a long time.',
  },
  {
    label: 'Radio',
    group: forms,
    description: 'An easily stylable radio button, grouped by RadioGroup to pick one value.',
  },
  {
    label: 'Scroll Area',
    group: display,
    description: 'A native scroll container with custom scrollbars.',
  },
  {
    label: 'Select',
    group: forms,
    description: 'Choose one or more values from a list of options, opened from a button.',
  },
  {
    label: 'Separator',
    group: display,
    description: 'A separator element accessible to screen readers.',
  },
  {
    label: 'Slider',
    group: forms,
    description: 'Pick a number or a range of numbers by dragging a thumb along a track.',
  },
  {
    label: 'Switch',
    group: forms,
    description: 'A control that turns a setting on or off right away.',
  },
  { label: 'Tabs', group: menus, description: 'Toggle between related panels on the same page.' },
  {
    label: 'Toast',
    group: overlays,
    description: 'Show short, temporary notifications that stack, pause on hover and swipe away.',
  },
  { label: 'Toggle', group: forms, description: 'A two-state button that can be on or off.' },
  {
    label: 'Toggle Group',
    group: forms,
    description: 'Provides a shared state to a series of toggle buttons.',
  },
  {
    label: 'Toolbar',
    group: menus,
    description: 'A container for grouping a set of buttons and controls.',
  },
  {
    label: 'Tooltip',
    group: overlays,
    description: 'A short label that appears when an element is hovered or focused.',
  },
])

export const guideNav = entries('guides', [
  {
    label: 'Installation',
    seoTitle: `Installation: add ${site.name} to Vue 3 or Nuxt`,
    description: `Add ${site.name} to a Vue 3 or Nuxt project and render your first component.`,
    metaDescription: `Install ${site.name} with npm, pnpm or yarn, import headless components into a Vue 3 or Nuxt app, add your own styles and render them on the server.`,
  },
  {
    label: 'Styling',
    seoTitle: 'Styling headless Vue components',
    description:
      'Style unstyled parts with classes, the data attributes and CSS variables they expose, and the element you render.',
    metaDescription:
      'Style headless Vue components with plain CSS or Tailwind: classes, state data attributes, CSS variables for sizes and positions, and custom elements.',
  },
  {
    label: 'SSR and Nuxt',
    seoTitle: 'SSR and Nuxt: server-render Vue components',
    description:
      'Render every component on the server, hydrate without mismatches and set the package up in Nuxt.',
    metaDescription:
      'Server-render headless Vue components and hydrate without mismatches: Nuxt setup, stable ids, portals, client-only behavior and global toasts.',
  },
  {
    label: 'Layering',
    seoTitle: 'Layering dialogs, popovers and toasts in Vue',
    description:
      'How portals, nested popups, modal layers and toasts stack, and how to keep them in order.',
    metaDescription:
      'How portals, nested popups, modal dialogs and toasts stack in Vue, and how Escape, focus and outside clicks reach the right layer.',
  },
  {
    label: 'Composition',
    seoTitle: 'Composition: as, as-child and wrapping Vue components',
    description:
      'Render parts as your own elements and components, combine several parts on one element and wrap them in your own components.',
    metaDescription:
      'Compose headless Vue components: change the rendered element with as, merge parts onto your own button with as-child, wrap parts in SFCs and use template refs.',
  },
  {
    label: 'Customization',
    seoTitle: 'Customization: change events, cancel and v-model in Vue',
    description:
      'Read why a component wants to change, cancel the change, let keys reach parent components and control state with v-model.',
    metaDescription:
      'Customize headless Vue components: read the reason of every change event, cancel a change, let Escape propagate, stop events and control state with v-model.',
  },
  {
    label: 'TypeScript',
    slug: 'typescript',
    seoTitle: 'TypeScript: typing headless Vue components',
    description:
      'Import prop, state and event types, type your wrappers and change handlers, and keep generic values typed.',
    metaDescription:
      'Type headless Vue components with TypeScript: prop, state and change event types, typed wrapper components, generic v-model values and data attribute constants.',
  },
  {
    label: 'Forms',
    seoTitle: 'Forms: accessible Vue forms with validation',
    description:
      'Name every control, validate with native constraints or your own rules, show server errors and submit the values.',
    metaDescription:
      'Build accessible Vue 3 forms with headless components: labels for every control, native and custom validation, server errors, FormData and error styling.',
  },
  {
    label: 'Animation',
    seoTitle: 'Animating headless Vue components',
    description:
      'Animate popups and panels with CSS transitions, keyframes or JavaScript, and keep closed content in the DOM.',
    metaDescription:
      'Animate headless Vue components with CSS transitions, keyframes or the Web Animations API: enter and exit styles, keep-mounted content and panel height.',
  },
])

export const utilityNav = entries('utilities', [
  {
    label: 'CSP Provider',
    seoTitle: 'CSP Provider: Content Security Policy for Vue',
    description:
      'Configures the inline style and script elements that components render under a Content Security Policy.',
    metaDescription:
      'Run headless Vue components under a strict Content Security Policy: pass a nonce to their inline style and script elements, or disable the style elements.',
  },
  {
    label: 'Direction Provider',
    seoTitle: 'Direction Provider: RTL support for Vue components',
    description: 'Enables right-to-left behavior for the components inside it.',
    metaDescription:
      'Enable right-to-left behavior in headless Vue components: arrow keys in sliders, tabs, menus and toolbars, and popup positioning follow the direction.',
  },
  {
    label: 'mergeProps',
    seoTitle: 'mergeProps: merge Vue props, classes and handlers',
    description:
      'Merges several sets of props into one, combining classes, styles and event handlers.',
    metaDescription:
      "Merge several sets of Vue props into one: classes and styles combine, event handlers chain, and a handler can skip the component's own logic.",
  },
  {
    label: 'useRender',
    seoTitle: 'useRender: build Vue components with render and as-child',
    description: `Builds custom components that support render, as and as-child like the components in ${site.name}.`,
    metaDescription: `Build your own Vue components that accept render, as and as-child like the ones in ${site.name}, with state data attributes and merged props.`,
  },
])

export const docPages: DocEntry[] = [...overviewNav, ...componentNav, ...guideNav, ...utilityNav]

export const findDocPage = (path: string) =>
  docPages.find((page) => page.to === path.replace(/\/$/, ''))

export const navigation: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Introduction', to: '/' },
      { label: 'Installation', to: '/guides/installation' },
      ...overviewNav,
      { label: 'All components', to: '/components' },
    ],
  },
  { title: 'Guides', items: guideNav.filter((page) => page.label !== 'Installation') },
  { title: 'Components', items: componentNav },
  { title: 'Utilities', items: utilityNav },
]
