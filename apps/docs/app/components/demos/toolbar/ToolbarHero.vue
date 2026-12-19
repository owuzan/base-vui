<script setup lang="ts">
import { Select, Toggle, ToggleGroup, Toolbar } from 'base-vui-core'
import {
  PhCaretDown,
  PhCheck,
  PhTextAlignCenter,
  PhTextAlignLeft,
  PhTextAlignRight,
  PhTextB,
  PhTextItalic,
  PhTextUnderline,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const fonts = { sans: 'Sans serif', serif: 'Serif', mono: 'Monospace' }
const marks = ref<string[]>([])
const align = ref(['left'])
const font = ref('sans')
</script>

<template>
  <div class="toolbar-editor">
    <Toolbar.Root class="toolbar toolbar-editor-bar" aria-label="Formatting">
      <ToggleGroup v-model="marks" multiple class="toolbar-group" aria-label="Text style">
        <Toolbar.Button as-child>
          <Toggle value="bold" class="toolbar-button" data-shape="square" aria-label="Bold">
            <PhTextB :size="16" weight="bold" />
          </Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child>
          <Toggle value="italic" class="toolbar-button" data-shape="square" aria-label="Italic">
            <PhTextItalic :size="16" />
          </Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child>
          <Toggle
            value="underline"
            class="toolbar-button"
            data-shape="square"
            aria-label="Underline"
          >
            <PhTextUnderline :size="16" />
          </Toggle>
        </Toolbar.Button>
      </ToggleGroup>

      <Toolbar.Separator class="toolbar-separator" />

      <ToggleGroup v-model="align" class="toolbar-group" aria-label="Alignment">
        <Toolbar.Button as-child>
          <Toggle value="left" class="toolbar-button" data-shape="square" aria-label="Align left">
            <PhTextAlignLeft :size="16" />
          </Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child>
          <Toggle
            value="center"
            class="toolbar-button"
            data-shape="square"
            aria-label="Align center"
          >
            <PhTextAlignCenter :size="16" />
          </Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child>
          <Toggle value="right" class="toolbar-button" data-shape="square" aria-label="Align right">
            <PhTextAlignRight :size="16" />
          </Toggle>
        </Toolbar.Button>
      </ToggleGroup>

      <Toolbar.Separator class="toolbar-separator" />

      <Select.Root v-model="font" :items="fonts">
        <Toolbar.Button as-child>
          <Select.Trigger class="toolbar-button toolbar-select-trigger" aria-label="Font">
            <Select.Value />
            <Select.Icon class="toolbar-select-icon"><PhCaretDown :size="14" /></Select.Icon>
          </Select.Trigger>
        </Toolbar.Button>
        <Select.Portal>
          <Select.Positioner class="positioner" :side-offset="6" :align-item-with-trigger="false">
            <Select.Popup class="popup toolbar-select-popup">
              <Select.List>
                <Select.Item v-for="(label, value) in fonts" :key="value" :value class="popup-item">
                  <Select.ItemText>{{ label }}</Select.ItemText>
                  <Select.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>

      <Toolbar.Separator class="toolbar-separator" />

      <Toolbar.Link class="toolbar-link" href="#">Edited 51m ago</Toolbar.Link>
    </Toolbar.Root>

    <p
      class="toolbar-editor-text"
      :data-bold="marks.includes('bold') || undefined"
      :data-italic="marks.includes('italic') || undefined"
      :data-underline="marks.includes('underline') || undefined"
      :data-align="align[0] ?? 'left'"
      :data-font="font"
      data-testid="editor-text"
    >
      The quarterly report is ready for review. Summaries for each region are in the appendix, and
      the open questions are listed at the end.
    </p>
  </div>
</template>
