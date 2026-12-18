<template>
  <div class="shell">
    <SiteHeader with-nav />
    <div class="shell-body">
      <aside class="shell-sidebar">
        <SiteNav />
      </aside>
      <main class="shell-main">
        <slot />
        <SiteFooter />
      </main>
    </div>
  </div>
</template>
