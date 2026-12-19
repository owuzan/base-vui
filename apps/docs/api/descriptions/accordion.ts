import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the accordion and owns which items are open.',
    Item: 'Groups a header with its panel.',
    Header: 'A heading that labels the panel. Renders an h3 element.',
    Trigger: 'The button that opens and closes its panel.',
    Panel: 'The collapsible content of an item.',
  },
  props: {
    Root: {
      modelValue: 'The values of the open items (`v-model`). Use it to control the accordion.',
      defaultValue: 'The values of the items open initially, when uncontrolled.',
      multiple: 'Whether several items can be open at the same time.',
      disabled: 'Whether the component should ignore user interaction.',
      orientation:
        'Deprecated. Only sets `data-orientation`; it no longer changes keyboard focus behavior.',
      loopFocus: 'Deprecated. It no longer affects keyboard focus behavior.',
      keepMounted: 'Whether to keep closed panels in the DOM, hidden.',
      hiddenUntilFound:
        'Whether closed panels use `hidden="until-found"`, so find in page can reveal and open them. Overrides `keepMounted`.',
    },
    Item: {
      value:
        'Identifies the item in the Root value. Generated when omitted; set it when the accordion is controlled or opens items initially.',
      disabled: 'Whether the item should ignore user interaction.',
    },
    Trigger: {
      nativeButton:
        'Whether the rendered element is a native `<button>`. Set to `false` when rendering another element with `as` or `asChild`.',
    },
    Panel: {
      keepMounted:
        'Whether to keep the panel in the DOM while closed. Defaults to the Root setting.',
      hiddenUntilFound:
        'Whether the closed panel uses `hidden="until-found"`. Overrides `keepMounted`. Defaults to the Root setting.',
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted when an item opens or closes, with the next value and the change details. Call `details.cancel()` to keep the current value.',
    },
    Item: {
      openChange:
        'Emitted when the item opens or closes, before the Root `valueChange`. Call `details.cancel()` to keep it as it is.',
    },
  },
} satisfies ComponentDocs
