import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Displays a user’s profile picture, initials or fallback icon. Renders a `<span>` element.',
    Image:
      'The image to be displayed in the avatar. Renders an `<img>` element once the image has loaded.',
    Fallback:
      'Rendered when the image fails to load or when no image is provided. Renders a `<span>` element.',
  },
  props: {
    Image: {
      src: 'The URL of the image.',
      srcset: 'Candidate image sources for different pixel densities and widths.',
      sizes: 'Media conditions that pick a source from `srcset`.',
      crossorigin: 'How the image is fetched across origins.',
      referrerpolicy: 'Which referrer to send when fetching the image.',
    },
  },
  events: {
    Image: {
      loadingStatusChange:
        "Emitted when the loading status changes, with `'idle'`, `'loading'`, `'loaded'` or `'error'`.",
    },
  },
} satisfies ComponentDocs
