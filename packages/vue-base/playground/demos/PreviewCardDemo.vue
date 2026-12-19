<script setup lang="ts">
import { PreviewCard } from 'base-vui-core'

interface Project {
  name: string
  summary: string
}
const projectCard = PreviewCard.createHandle<Project>()
const projects: Project[] = [
  { name: 'Vite', summary: 'Next generation frontend tooling.' },
  { name: 'Vitest', summary: 'A Vite-native testing framework.' },
  { name: 'Floating UI', summary: 'Positioning for floating elements.' },
]
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <p>
      The
      <PreviewCard.Root>
        <PreviewCard.Trigger href="https://vuejs.org" class="link">Vue</PreviewCard.Trigger>
        <PreviewCard.Portal>
          <PreviewCard.Positioner :side-offset="8">
            <PreviewCard.Popup class="popup">
              <PreviewCard.Arrow class="arrow" />
              <strong>Vue.js</strong>
              <span>The progressive JavaScript framework.</span>
              <a href="https://vuejs.org/guide/">Read the guide</a>
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>
      framework pairs well with
      <PreviewCard.Root>
        <PreviewCard.Trigger
          href="https://base-ui.com"
          class="link"
          :delay="200"
          :close-delay="100"
        >
          Base UI
        </PreviewCard.Trigger>
        <PreviewCard.Portal>
          <PreviewCard.Backdrop class="backdrop" />
          <PreviewCard.Positioner side="top" :side-offset="8">
            <PreviewCard.Popup class="popup">
              <PreviewCard.Arrow class="arrow" />
              Unstyled components (faster delays, with a backdrop).
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>
      .
    </p>
  </section>

  <section class="demo-section">
    <h3>Detached triggers, animated Viewport, wrapped links</h3>
    <p style="max-width: 360px">
      Built with
      <template v-for="(project, index) in projects" :key="project.name">
        <PreviewCard.Trigger :handle="projectCard" :payload="project" href="#" class="link">
          {{ project.name }}
        </PreviewCard.Trigger>
        {{ index < projects.length - 1 ? ', ' : '' }}
      </template>
      and a
      <PreviewCard.Trigger
        :handle="projectCard"
        :payload="{ name: 'Wrapped link', summary: 'Anchors to the hovered line.' }"
        href="#"
        class="link"
      >
        long link that wraps across more than one line of text
      </PreviewCard.Trigger>
      .
    </p>
    <PreviewCard.Root v-slot="{ payload }" :handle="projectCard">
      <PreviewCard.Portal>
        <PreviewCard.Positioner class="morph-positioner" :side-offset="8">
          <PreviewCard.Popup class="popup">
            <PreviewCard.Arrow class="arrow" />
            <PreviewCard.Viewport class="viewport">
              <strong>{{ (payload as Project | undefined)?.name }}</strong>
              <div>{{ (payload as Project | undefined)?.summary }}</div>
            </PreviewCard.Viewport>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  </section>
</template>

<style scoped>
.link {
  color: #4338ca;
}
.link[data-popup-open] {
  text-decoration-thickness: 2px;
}
.popup {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 240px;
  padding: 12px 16px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
.arrow {
  width: 10px;
  height: 10px;
  background: #fff;
  border: 1px solid #e5e5e5;
  transform: rotate(45deg);
}
.arrow[data-side='bottom'] {
  top: -6px;
  border-right: 0;
  border-bottom: 0;
}
.arrow[data-side='top'] {
  bottom: -6px;
  border-left: 0;
  border-top: 0;
}
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 5%);
}
.morph-positioner {
  transition:
    top 200ms,
    left 200ms;
}
.viewport {
  position: relative;
  overflow: hidden;
}
.viewport :deep([data-current]),
.viewport :deep([data-previous]) {
  transition:
    opacity 150ms,
    transform 150ms;
}
.viewport[data-activation-direction~='right'] :deep([data-current][data-starting-style]),
.viewport[data-activation-direction~='left'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(30%);
}
.viewport[data-activation-direction~='left'] :deep([data-current][data-starting-style]),
.viewport[data-activation-direction~='right'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(-30%);
}
</style>
