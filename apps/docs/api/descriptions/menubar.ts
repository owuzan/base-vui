import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Menubar:
      'The bar that holds the menus of an application. Renders a div with the menubar role; every Menu.Root inside it becomes one of its menus.',
  },
  props: {
    Menubar: {
      disabled: 'Whether the whole menubar ignores user interaction. Disables every trigger.',
      orientation: {
        description:
          'Orientation of the menubar, which controls the arrow keys used for navigation.',
        type: "'horizontal' | 'vertical'",
      },
    },
  },
} satisfies ComponentDocs
