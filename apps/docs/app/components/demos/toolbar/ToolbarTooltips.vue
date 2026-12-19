<script setup lang="ts">
import { Toolbar, Tooltip } from 'base-vui'
import {
  PhArrowClockwise,
  PhArrowCounterClockwise,
  PhDownloadSimple,
  PhLink,
  PhShareNetwork,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const done = ref(3)
const undone = ref(0)
const lastAction = ref('none')

function undo() {
  done.value--
  undone.value++
  lastAction.value = 'Undo'
}

function redo() {
  undone.value--
  done.value++
  lastAction.value = 'Redo'
}

const shareActions = [
  { label: 'Copy link', shortcut: '⌘L', icon: PhLink },
  { label: 'Download', shortcut: '⌘D', icon: PhDownloadSimple },
  { label: 'Share', shortcut: '⇧⌘S', icon: PhShareNetwork },
]
</script>

<template>
  <div class="toolbar-stack">
    <Tooltip.Provider :delay="400">
      <Toolbar.Root class="toolbar" aria-label="Document actions">
        <Tooltip.Root>
          <Tooltip.Trigger as-child>
            <Toolbar.Button
              class="toolbar-button"
              data-shape="square"
              aria-label="Undo"
              :disabled="done === 0"
              @click="undo"
            >
              <PhArrowCounterClockwise :size="16" />
            </Toolbar.Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="8">
              <Tooltip.Popup class="toolbar-tooltip">
                {{ done === 0 ? 'Nothing to undo' : 'Undo' }}
                <span class="toolbar-tooltip-shortcut">⌘Z</span>
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>

        <Tooltip.Root>
          <Tooltip.Trigger as-child>
            <Toolbar.Button
              class="toolbar-button"
              data-shape="square"
              aria-label="Redo"
              :disabled="undone === 0"
              @click="redo"
            >
              <PhArrowClockwise :size="16" />
            </Toolbar.Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="8">
              <Tooltip.Popup class="toolbar-tooltip">
                {{ undone === 0 ? 'Nothing to redo' : 'Redo' }}
                <span class="toolbar-tooltip-shortcut">⇧⌘Z</span>
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>

        <Toolbar.Separator class="toolbar-separator" />

        <Tooltip.Root v-for="action in shareActions" :key="action.label">
          <Tooltip.Trigger as-child>
            <Toolbar.Button
              class="toolbar-button"
              data-shape="square"
              :aria-label="action.label"
              @click="lastAction = action.label"
            >
              <component :is="action.icon" :size="16" />
            </Toolbar.Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="8">
              <Tooltip.Popup class="toolbar-tooltip">
                {{ action.label }}
                <span class="toolbar-tooltip-shortcut">{{ action.shortcut }}</span>
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Toolbar.Root>
    </Tooltip.Provider>

    <p class="demo-readout">
      Last action: <output data-testid="tooltip-action">{{ lastAction }}</output> ·
      <output data-testid="tooltip-history">{{ done }} edits, {{ undone }} undone</output>
    </p>
  </div>
</template>
