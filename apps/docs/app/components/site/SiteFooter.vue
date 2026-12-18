<script setup lang="ts">
import { site } from '~/site'
</script>

<template>
  <footer class="site-footer">
    <p>
      {{ site.name }} is MIT licensed. Component behavior follows
      <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a>.
    </p>
    <p>
      This site's visual design is adapted from
      <a href="https://github.com/cloudflare/kumo" target="_blank" rel="noopener noreferrer"
        >Kumo</a
      >
      by Cloudflare (MIT). It is not affiliated with Cloudflare or Base UI.
    </p>
  </footer>
</template>
