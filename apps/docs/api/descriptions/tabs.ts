import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups the tabs and their panels and owns the active value. Renders a <div>.',
    List: 'Groups the tabs and handles arrow key navigation. Renders a <div> with role="tablist".',
    Tab: 'A button that activates its panel. Renders a <button> with role="tab".',
    Indicator: 'Follows the active tab, sized and placed through CSS variables. Renders a <span>.',
    Panel: 'The content shown while its tab is active. Renders a <div> with role="tabpanel".',
  },
  events: {
    Root: {
      valueChange:
        'Emitted when the active tab changes, with the reason, the event and the activation direction. Call details.cancel() to keep the current tab.',
    },
  },
} satisfies ComponentDocs
