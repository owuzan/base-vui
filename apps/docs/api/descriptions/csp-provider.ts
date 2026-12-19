import type { ComponentDocs } from '../shared'

export default {
  parts: {
    CSPProvider:
      'Configures how components inside it render inline `<style>` and `<script>` elements under a Content Security Policy. Renders no element of its own.',
  },
  props: {
    CSPProvider: {
      nonce:
        'The nonce applied to the inline `<style>` and `<script>` elements that components render. Use the same value as the `nonce-` source in your policy.',
      disableStyleElements: {
        description:
          'Whether components skip their inline `<style>` elements. Provide the equivalent rules in your own stylesheet instead. Inline scripts are not affected.',
        default: 'false',
      },
    },
  },
} satisfies ComponentDocs
