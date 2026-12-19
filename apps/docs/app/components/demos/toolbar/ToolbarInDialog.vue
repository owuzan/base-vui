<script setup lang="ts">
import {
  AlertDialog,
  createToastManager,
  Dialog,
  Menu,
  Toast,
  Toggle,
  ToggleGroup,
  Toolbar,
  Tooltip,
} from 'base-vui'
import {
  PhCaretDown,
  PhImage,
  PhLink,
  PhListBullets,
  PhTextB,
  PhTextItalic,
  PhTrash,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const draft = 'Our new office opens on Monday. Here is everything you need to know.'
const toasts = createToastManager()
const open = ref(false)
const body = ref(draft)
const marks = ref<string[]>([])

const styles = [
  { value: 'bold', label: 'Bold', shortcut: '⌘B', icon: PhTextB },
  { value: 'italic', label: 'Italic', shortcut: '⌘I', icon: PhTextItalic },
]

function insert(label: string, text: string) {
  body.value += text
  toasts.add({ title: `${label} inserted`, description: 'The post has unsaved changes.' })
}

function discard() {
  body.value = draft
  marks.value = []
  open.value = false
}

function save() {
  open.value = false
  toasts.add({ title: 'Post saved', description: 'Your changes are live.' })
}
</script>

<template>
  <Toast.Provider :toast-manager="toasts">
    <Dialog.Root v-model:open="open">
      <Dialog.Trigger class="button">Edit post</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup" data-size="lg">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Edit post</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Changes are visible to the whole team once you save.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="toolbar-editor">
              <Tooltip.Provider :delay="400">
                <Toolbar.Root class="toolbar toolbar-editor-bar" aria-label="Post formatting">
                  <ToggleGroup v-model="marks" multiple class="toolbar-group" aria-label="Style">
                    <Tooltip.Root v-for="style in styles" :key="style.value">
                      <Tooltip.Trigger as-child>
                        <Toolbar.Button as-child>
                          <Toggle
                            :value="style.value"
                            class="toolbar-button"
                            data-shape="square"
                            :aria-label="style.label"
                          >
                            <component :is="style.icon" :size="16" />
                          </Toggle>
                        </Toolbar.Button>
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Positioner class="positioner" :side-offset="8">
                          <Tooltip.Popup class="toolbar-tooltip">
                            {{ style.label }}
                            <span class="toolbar-tooltip-shortcut">{{ style.shortcut }}</span>
                          </Tooltip.Popup>
                        </Tooltip.Positioner>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </ToggleGroup>

                  <Toolbar.Separator class="toolbar-separator" />

                  <Menu.Root>
                    <Toolbar.Button as-child>
                      <Menu.Trigger class="toolbar-button">
                        Insert
                        <PhCaretDown :size="14" class="toolbar-button-icon" />
                      </Menu.Trigger>
                    </Toolbar.Button>
                    <Menu.Portal>
                      <Menu.Positioner class="positioner" :side-offset="6" align="start">
                        <Menu.Popup class="popup toolbar-menu-popup">
                          <Menu.Item
                            class="popup-item toolbar-menu-item"
                            @click="insert('Image', '\n\n[office-map.png]')"
                          >
                            <PhImage :size="16" class="toolbar-menu-item-icon" />
                            Image
                          </Menu.Item>
                          <Menu.Item
                            class="popup-item toolbar-menu-item"
                            @click="insert('Link', ' https://acme.dev/office')"
                          >
                            <PhLink :size="16" class="toolbar-menu-item-icon" />
                            Link
                          </Menu.Item>
                          <Menu.Item
                            class="popup-item toolbar-menu-item"
                            @click="insert('List', '\n\n- Parking\n- Badges\n- Lunch')"
                          >
                            <PhListBullets :size="16" class="toolbar-menu-item-icon" />
                            List
                          </Menu.Item>
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.Root>

                  <AlertDialog.Root>
                    <Toolbar.Button as-child>
                      <AlertDialog.Trigger
                        class="toolbar-button toolbar-trailing"
                        data-variant="destructive"
                      >
                        <PhTrash :size="16" />
                        Discard
                      </AlertDialog.Trigger>
                    </Toolbar.Button>
                    <AlertDialog.Portal>
                      <AlertDialog.Popup class="dialog-popup" data-size="sm">
                        <div class="dialog-header">
                          <AlertDialog.Title class="dialog-title"
                            >Discard changes?</AlertDialog.Title
                          >
                          <AlertDialog.Description class="dialog-description">
                            The post goes back to its last saved version.
                          </AlertDialog.Description>
                        </div>
                        <div class="dialog-footer">
                          <AlertDialog.Close class="button">Keep editing</AlertDialog.Close>
                          <AlertDialog.Close
                            class="button"
                            data-variant="destructive"
                            @click="discard"
                          >
                            Discard
                          </AlertDialog.Close>
                        </div>
                      </AlertDialog.Popup>
                    </AlertDialog.Portal>
                  </AlertDialog.Root>
                </Toolbar.Root>
              </Tooltip.Provider>
              <textarea
                v-model="body"
                class="toolbar-editor-input"
                :data-bold="marks.includes('bold') || undefined"
                :data-italic="marks.includes('italic') || undefined"
                aria-label="Post body"
                rows="5"
              />
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <button class="button" data-variant="primary" type="button" @click="save">Save</button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>

    <ToastStack />
  </Toast.Provider>
</template>
