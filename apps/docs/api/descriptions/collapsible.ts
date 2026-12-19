import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the collapsible and owns its open state.',
    Trigger: 'The button that opens and closes the panel.',
    Panel: 'The content that is shown and hidden.',
  },
  props: {
    Root: {
      open: 'Whether the panel is open (`v-model:open`). Use it to control the collapsible.',
      defaultOpen: 'Whether the panel is open initially, when uncontrolled.',
      disabled: 'Whether the component should ignore user interaction.',
    },
    Trigger: {
      nativeButton:
        'Whether the rendered element is a native `<button>`. Set to `false` when rendering another element with `as` or `asChild`.',
      disabled: 'Whether the trigger should ignore user interaction. Defaults to the Root setting.',
    },
    Panel: {
      keepMounted: 'Whether to keep the panel in the DOM while closed, hidden.',
      hiddenUntilFound:
        'Whether the closed panel uses `hidden="until-found"`, so find in page can reveal and open it. Overrides `keepMounted`.',
    },
  },
  events: {
    Root: {
      openChange:
        'Emitted when the panel opens or closes, with the reason and the event. Call `details.cancel()` to keep the current state.',
    },
  },
} satisfies ComponentDocs
