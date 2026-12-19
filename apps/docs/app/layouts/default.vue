<template>
  <div class="shell">
    <a href="#main" class="skip-link">Skip to content</a>
    <SiteHeader with-nav />
    <div class="shell-body">
      <aside class="shell-sidebar">
        <SiteNav />
      </aside>
      <main id="main" class="shell-main" tabindex="-1">
        <slot />
        <SiteFooter />
      </main>
    </div>
  </div>
</template>
