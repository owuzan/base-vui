<script setup lang="ts">
import { Switch, Toolbar } from 'base-vui-core'
import { PhCopy, PhLink, PhPaperclip, PhTextB, PhTextItalic } from '@phosphor-icons/vue'
import { ref } from 'vue'

const readOnly = ref(true)
</script>

<template>
  <div class="toolbar-stack">
    <Toolbar.Root class="toolbar" aria-label="Comment">
      <Toolbar.Group :disabled="readOnly" class="toolbar-group" aria-label="Formatting">
        <Toolbar.Button class="toolbar-button" data-shape="square" aria-label="Bold">
          <PhTextB :size="16" weight="bold" />
        </Toolbar.Button>
        <Toolbar.Button class="toolbar-button" data-shape="square" aria-label="Italic">
          <PhTextItalic :size="16" />
        </Toolbar.Button>
        <Toolbar.Button class="toolbar-button" data-shape="square" aria-label="Insert link">
          <PhLink :size="16" />
        </Toolbar.Button>
      </Toolbar.Group>

      <Toolbar.Separator class="toolbar-separator" />

      <Toolbar.Button class="toolbar-button" :disabled="readOnly" :focusable-when-disabled="false">
        <PhPaperclip :size="16" class="toolbar-button-icon" />
        Attach
      </Toolbar.Button>
      <Toolbar.Button class="toolbar-button">
        <PhCopy :size="16" class="toolbar-button-icon" />
        Copy text
      </Toolbar.Button>
    </Toolbar.Root>

    <div class="toolbar-switch-label">
      <Switch.Root
        v-model:checked="readOnly"
        class="switch"
        aria-labelledby="toolbar-read-only-label"
      >
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      <span id="toolbar-read-only-label">Read-only</span>
    </div>
  </div>
</template>
