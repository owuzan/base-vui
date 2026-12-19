<script setup lang="ts">
import { ref } from 'vue'
import { NavigationMenu, type NavigationMenuRootActions } from 'base-vui-core'

const value = ref<unknown>(null)
const heldMenu = ref<NavigationMenuRootActions | null>(null)
const fading = ref(false)

// Keeps the popup mounted on close and runs a JS-driven fade before calling `unmount()`.
function onHeldValueChange(next: unknown, details: { preventUnmountOnClose: () => void }) {
  if (next !== null) return
  details.preventUnmountOnClose()
  fading.value = true
  setTimeout(() => {
    fading.value = false
    heldMenu.value?.unmount()
  }, 400)
}
const overview = [
  {
    href: '#navigation-menu',
    title: 'Quick start',
    text: 'Install and assemble your first component.',
  },
  {
    href: '#navigation-menu',
    title: 'Accessibility',
    text: 'Learn how we build accessible components.',
  },
  { href: '#navigation-menu', title: 'Releases', text: 'See what is new in the latest versions.' },
]
const handbook = [
  { href: '#navigation-menu', title: 'Styling', text: 'Style components with data attributes.' },
  { href: '#navigation-menu', title: 'Animation', text: 'Animate with CSS transitions.' },
]
</script>

<template>
  <section class="demo-section">
    <h3>Hover or click, with a nested submenu</h3>
    <p>value: {{ value }}</p>
    <NavigationMenu.Root v-model="value" class="root">
      <NavigationMenu.List class="list">
        <NavigationMenu.Item value="overview">
          <NavigationMenu.Trigger class="trigger">
            Overview <NavigationMenu.Icon class="icon" />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content class="content">
            <ul class="links">
              <li v-for="link in overview" :key="link.title">
                <NavigationMenu.Link class="link" :href="link.href" close-on-click>
                  <strong>{{ link.title }}</strong>
                  <span>{{ link.text }}</span>
                </NavigationMenu.Link>
              </li>
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item value="handbook">
          <NavigationMenu.Trigger class="trigger">
            Handbook <NavigationMenu.Icon class="icon" />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content class="content">
            <ul class="links">
              <li v-for="link in handbook" :key="link.title">
                <NavigationMenu.Link class="link" :href="link.href" close-on-click>
                  <strong>{{ link.title }}</strong>
                  <span>{{ link.text }}</span>
                </NavigationMenu.Link>
              </li>
              <li>
                <NavigationMenu.Root orientation="vertical">
                  <NavigationMenu.List class="nested-list">
                    <NavigationMenu.Item value="more">
                      <NavigationMenu.Trigger class="trigger">More guides ▸</NavigationMenu.Trigger>
                      <NavigationMenu.Content class="content">
                        <ul class="links">
                          <li v-for="link in overview" :key="link.title">
                            <NavigationMenu.Link class="link" :href="link.href" close-on-click>
                              <strong>{{ link.title }}</strong>
                            </NavigationMenu.Link>
                          </li>
                        </ul>
                      </NavigationMenu.Content>
                    </NavigationMenu.Item>
                  </NavigationMenu.List>
                  <NavigationMenu.Portal>
                    <NavigationMenu.Positioner side="right" align="start" :side-offset="8">
                      <NavigationMenu.Popup class="popup">
                        <NavigationMenu.Viewport class="viewport" />
                      </NavigationMenu.Popup>
                    </NavigationMenu.Positioner>
                  </NavigationMenu.Portal>
                </NavigationMenu.Root>
              </li>
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Link class="trigger" href="#navigation-menu" active
            >GitHub</NavigationMenu.Link
          >
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner class="positioner" :side-offset="10" :collision-padding="16">
          <NavigationMenu.Popup class="popup">
            <NavigationMenu.Arrow class="arrow" />
            <NavigationMenu.Viewport class="viewport" />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  </section>
  <section class="demo-section">
    <h3>preventUnmountOnClose + unmount() action</h3>
    <button type="button" @click="heldMenu?.close()">close() action</button>
    <NavigationMenu.Root ref="heldMenu" class="root" @value-change="onHeldValueChange">
      <NavigationMenu.List class="list">
        <NavigationMenu.Item value="held">
          <NavigationMenu.Trigger class="trigger">
            Externally animated <NavigationMenu.Icon class="icon" />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content class="content">
            <ul class="links">
              <li v-for="link in handbook" :key="link.title">
                <NavigationMenu.Link class="link" :href="link.href" close-on-click>
                  <strong>{{ link.title }}</strong>
                </NavigationMenu.Link>
              </li>
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner class="positioner" :side-offset="10">
          <NavigationMenu.Popup class="popup" :style="{ opacity: fading ? 0.2 : undefined }">
            <NavigationMenu.Viewport class="viewport" />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  </section>
</template>

<style scoped>
.list,
.nested-list,
.links {
  display: flex;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.nested-list,
.links {
  flex-direction: column;
}
.trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border: 0;
  border-radius: 6px;
  background: none;
  font: inherit;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}
.trigger:hover,
.trigger[data-popup-open] {
  background: #f5f5f5;
}
.trigger[data-active] {
  text-decoration: underline;
}
.icon {
  font-size: 10px;
  transition: transform 200ms;
}
.icon[data-popup-open] {
  transform: rotate(180deg);
}
.positioner {
  transition:
    top 250ms,
    left 250ms;
}
.positioner[data-instant] {
  transition: none;
}
.popup {
  position: relative;
  width: var(--popup-width);
  height: var(--popup-height);
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.12);
  transform-origin: var(--transform-origin);
  transition:
    opacity 200ms,
    transform 200ms,
    width 250ms,
    height 250ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.95);
}
.viewport {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.content {
  width: max-content;
  max-width: 420px;
  padding: 12px;
  transition:
    opacity 200ms,
    transform 200ms;
}
.content[data-starting-style],
.content[data-ending-style] {
  opacity: 0;
}
.content[data-starting-style][data-activation-direction='right'],
.content[data-ending-style][data-activation-direction='left'] {
  transform: translateX(40px);
}
.content[data-starting-style][data-activation-direction='left'],
.content[data-ending-style][data-activation-direction='right'] {
  transform: translateX(-40px);
}
.content[data-ending-style] {
  position: absolute;
  top: 0;
  left: 0;
}
.link {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-radius: 6px;
  color: inherit;
  text-decoration: none;
}
.link:hover,
.link:focus-visible {
  background: #f5f5f5;
}
.link span {
  font-size: 13px;
  color: #737373;
}
.arrow {
  width: 12px;
  height: 12px;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-right: 0;
  border-bottom: 0;
  transform: rotate(45deg);
}
.arrow[data-side='bottom'] {
  top: -7px;
}
</style>
