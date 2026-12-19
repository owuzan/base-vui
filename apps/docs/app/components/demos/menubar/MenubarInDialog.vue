<script setup lang="ts">
import { Dialog, Menu, Menubar, ScrollArea, Toast, createToastManager } from 'base-vui-core'
import {
  PhArrowClockwise,
  PhArrowCounterClockwise,
  PhCaretRight,
  PhCheck,
  PhCopy,
  PhDownloadSimple,
  PhFrameCorners,
  PhImage,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const toasts = createToastManager()
const rotation = ref(0)
const flipped = ref(false)
const size = ref({ width: 1600, height: 900 })
const resizeOpen = ref(false)
const draft = ref({ width: 1600, height: 900 })

function rotate(degrees: number) {
  rotation.value = (rotation.value + degrees + 360) % 360
}

function openResize() {
  draft.value = { ...size.value }
  resizeOpen.value = true
}

function applyResize() {
  size.value = { ...draft.value }
  resizeOpen.value = false
}

function exportAs(format: string) {
  toasts.add({ title: 'Export started', description: `cover.jpg is being saved as ${format}.` })
}

function copy() {
  toasts.add({ title: 'Copied', description: 'cover.jpg is on the clipboard.' })
}
</script>

<template>
  <Toast.Provider :toast-manager="toasts">
    <Dialog.Root>
      <Dialog.Trigger class="button">Edit image</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">cover.jpg</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Adjust the image before you publish it.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <Menubar class="menubar">
              <Menu.Root>
                <Menu.Trigger class="menubar-trigger">Image</Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner class="positioner" :side-offset="6">
                    <Menu.Popup class="popup menubar-popup">
                      <ScrollArea.Root class="popup-scroll">
                        <ScrollArea.Viewport class="popup-viewport">
                          <Menu.Item class="popup-item menubar-item" @click="rotate(-90)">
                            <PhArrowCounterClockwise :size="16" class="menubar-item-icon" />
                            Rotate left
                          </Menu.Item>
                          <Menu.Item class="popup-item menubar-item" @click="rotate(90)">
                            <PhArrowClockwise :size="16" class="menubar-item-icon" />
                            Rotate right
                          </Menu.Item>
                          <Menu.CheckboxItem
                            v-model:checked="flipped"
                            class="popup-item menubar-item menubar-check-item"
                          >
                            <Menu.CheckboxItemIndicator
                              class="menubar-check-indicator"
                              keep-mounted
                            >
                              <PhCheck :size="16" />
                            </Menu.CheckboxItemIndicator>
                            <span class="menubar-check-label">Flip horizontally</span>
                          </Menu.CheckboxItem>
                          <Menu.Separator class="popup-separator" />
                          <Menu.Item class="popup-item menubar-item" @click="openResize">
                            <PhFrameCorners :size="16" class="menubar-item-icon" />
                            Resize…
                          </Menu.Item>
                        </ScrollArea.Viewport>
                        <ScrollArea.Scrollbar class="scrollbar">
                          <ScrollArea.Thumb class="scrollbar-thumb" />
                        </ScrollArea.Scrollbar>
                      </ScrollArea.Root>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
              <Menu.Root>
                <Menu.Trigger class="menubar-trigger">Export</Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner class="positioner" :side-offset="6">
                    <Menu.Popup class="popup menubar-popup">
                      <ScrollArea.Root class="popup-scroll">
                        <ScrollArea.Viewport class="popup-viewport">
                          <Menu.Item class="popup-item menubar-item" @click="copy">
                            <PhCopy :size="16" class="menubar-item-icon" />
                            Copy to clipboard
                          </Menu.Item>
                          <Menu.SubmenuRoot>
                            <Menu.SubmenuTrigger
                              class="popup-item menubar-item menubar-submenu-trigger"
                            >
                              <PhDownloadSimple :size="16" class="menubar-item-icon" />
                              Download as
                              <PhCaretRight :size="14" class="menubar-item-end" />
                            </Menu.SubmenuTrigger>
                            <Menu.Portal>
                              <Menu.Positioner class="positioner" :align-offset="-6">
                                <Menu.Popup class="popup menubar-popup">
                                  <ScrollArea.Root class="popup-scroll">
                                    <ScrollArea.Viewport class="popup-viewport">
                                      <Menu.Item
                                        v-for="format in ['PNG', 'JPEG', 'WebP']"
                                        :key="format"
                                        class="popup-item menubar-item"
                                        @click="exportAs(format)"
                                      >
                                        {{ format }}
                                      </Menu.Item>
                                    </ScrollArea.Viewport>
                                    <ScrollArea.Scrollbar class="scrollbar">
                                      <ScrollArea.Thumb class="scrollbar-thumb" />
                                    </ScrollArea.Scrollbar>
                                  </ScrollArea.Root>
                                </Menu.Popup>
                              </Menu.Positioner>
                            </Menu.Portal>
                          </Menu.SubmenuRoot>
                        </ScrollArea.Viewport>
                        <ScrollArea.Scrollbar class="scrollbar">
                          <ScrollArea.Thumb class="scrollbar-thumb" />
                        </ScrollArea.Scrollbar>
                      </ScrollArea.Root>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </Menubar>
            <div class="menubar-canvas">
              <PhImage :size="40" :mirrored="flipped" class="menubar-canvas-image" />
              <p class="menubar-canvas-meta">
                <output data-testid="image-size">{{ size.width }} × {{ size.height }}</output>
                · rotated <output data-testid="image-rotation">{{ rotation }}°</output>
                <template v-if="flipped"> · flipped</template>
              </p>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>

          <Dialog.Root v-model:open="resizeOpen">
            <Dialog.Portal>
              <Dialog.Popup class="dialog-popup" data-size="sm">
                <form @submit.prevent="applyResize">
                  <div class="dialog-header">
                    <Dialog.Title class="dialog-title">Resize image</Dialog.Title>
                    <Dialog.Description class="dialog-description">
                      Size in pixels.
                    </Dialog.Description>
                  </div>
                  <div class="dialog-body menubar-resize-fields">
                    <label class="field">
                      <span class="field-label">Width</span>
                      <input v-model.number="draft.width" class="input" type="number" min="1" />
                    </label>
                    <label class="field">
                      <span class="field-label">Height</span>
                      <input v-model.number="draft.height" class="input" type="number" min="1" />
                    </label>
                  </div>
                  <div class="dialog-footer">
                    <Dialog.Close class="button" type="button">Cancel</Dialog.Close>
                    <button class="button" data-variant="primary" type="submit">Apply</button>
                  </div>
                </form>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>

    <ToastStack />
  </Toast.Provider>
</template>
