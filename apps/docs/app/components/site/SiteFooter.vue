<script setup lang="ts">
import { site } from '~/site'
</script>

<template>
  <footer class="site-footer">
    <p>
      {{ site.name }} is an unofficial, MIT licensed Vue port of
      <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a>. It is not
      affiliated with or endorsed by MUI or the Base UI team.
    </p>
    <p>
      This site's visual design is adapted from
      <a href="https://github.com/cloudflare/kumo" target="_blank" rel="noopener noreferrer"
        >Kumo</a
      >
      by Cloudflare (MIT), and is not affiliated with Cloudflare.
    </p>
  </footer>
</template>
