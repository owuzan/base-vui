<script setup lang="ts">
import { defineComponent, h, ref } from 'vue'
import {
  Combobox,
  createToastManager,
  Dialog,
  Menu,
  Popover,
  Select,
  Toast,
  useToastManager,
} from 'base-vui-core'

const toastManager = createToastManager()
const fruits = ['Apple', 'Banana', 'Cherry', 'Grape', 'Mango']
const cities = ['Ankara', 'Berlin', 'Istanbul', 'Paris', 'Tokyo']
const log = ref<string[]>([])
let count = 0

function record(message: string) {
  log.value = [message, ...log.value].slice(0, 6)
}

function notify(from: string) {
  const n = ++count
  toastManager.add({
    title: `Toast ${n}`,
    description: `Triggered from ${from}`,
    timeout: 0,
    actionProps: { children: 'Undo', onClick: () => record(`Undo pressed on toast ${n}`) },
  })
}

const ToastList = defineComponent({
  setup() {
    const { toasts } = useToastManager()
    return () =>
      toasts.value.map((toast) =>
        h(Toast.Root, { key: toast.id, toast, class: 'ns-toast' }, () =>
          h(Toast.Content, () => [
            h(Toast.Title, { class: 'ns-toast-title' }),
            h(Toast.Description, { class: 'ns-toast-description' }),
            h('div', { class: 'ns-row' }, [
              h(Toast.Action, { class: 'ns-btn' }),
              h(Toast.Close, { class: 'ns-btn', 'aria-label': 'Close' }, () => '×'),
            ]),
          ]),
        ),
      )
  },
})

const FruitSelect = defineComponent({
  props: { label: { type: String, required: true } },
  setup(props) {
    return () =>
      h(
        Select.Root,
        {
          onValueChange: (value: unknown) => record(`${props.label}: selected ${String(value)}`),
        },
        () => [
          h(Select.Trigger, { class: 'ns-btn ns-trigger', 'aria-label': props.label }, () => [
            h(Select.Value, { placeholder: props.label }),
            h(Select.Icon, () => '▾'),
          ]),
          h(Select.Portal, () =>
            h(Select.Positioner, { class: 'ns-positioner' }, () =>
              h(Select.Popup, { class: 'ns-popup' }, () =>
                h(Select.List, () =>
                  fruits.map((fruit) =>
                    h(Select.Item, { key: fruit, value: fruit, class: 'ns-item' }, () => [
                      h(Select.ItemIndicator, { class: 'ns-indicator' }, () => '✓'),
                      h(Select.ItemText, () => fruit),
                    ]),
                  ),
                ),
              ),
            ),
          ),
        ],
      )
  },
})
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <section class="demo-section">
      <h3>Dialog &gt; Select</h3>
      <p>
        Item press selects without closing the dialog. Escape closes the select, then the dialog.
      </p>
      <Dialog.Root>
        <Dialog.Trigger class="ns-btn">Open dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop class="ns-backdrop" />
          <Dialog.Popup class="ns-dialog">
            <Dialog.Title class="ns-title">Dialog with a select</Dialog.Title>
            <div class="ns-row">
              <FruitSelect label="Fruit" />
              <button class="ns-btn" @click="notify('the dialog')">Show toast</button>
            </div>
            <Dialog.Close class="ns-btn">Close</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section class="demo-section">
      <h3>Dialog &gt; Dialog &gt; Select</h3>
      <p>Escape and backdrop presses close one level at a time; toasts stay clickable.</p>
      <Dialog.Root>
        <Dialog.Trigger class="ns-btn">Open outer dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop class="ns-backdrop" />
          <Dialog.Popup class="ns-dialog">
            <Dialog.Title class="ns-title">Outer dialog</Dialog.Title>
            <div class="ns-row">
              <button class="ns-btn" @click="notify('the outer dialog')">Show toast</button>
              <Dialog.Root>
                <Dialog.Trigger class="ns-btn">Open inner dialog</Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Backdrop force-render class="ns-backdrop" />
                  <Dialog.Popup class="ns-dialog">
                    <Dialog.Title class="ns-title">Inner dialog</Dialog.Title>
                    <div class="ns-row">
                      <FruitSelect label="Inner fruit" />
                      <button class="ns-btn" @click="notify('the inner dialog')">Show toast</button>
                    </div>
                    <Dialog.Close class="ns-btn">Close inner</Dialog.Close>
                  </Dialog.Popup>
                </Dialog.Portal>
              </Dialog.Root>
            </div>
            <Dialog.Close class="ns-btn">Close outer</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section class="demo-section">
      <h3>Menu, Popover and Combobox inside a Dialog</h3>
      <p>Menu &gt; submenu and Popover &gt; Menu: Escape closes the topmost layer only.</p>
      <Dialog.Root>
        <Dialog.Trigger class="ns-btn">Open dialog with layers</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop class="ns-backdrop" />
          <Dialog.Popup class="ns-dialog">
            <Dialog.Title class="ns-title">Layers</Dialog.Title>
            <div class="ns-row">
              <Menu.Root>
                <Menu.Trigger class="ns-btn">Menu</Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner class="ns-positioner" :side-offset="4">
                    <Menu.Popup class="ns-popup">
                      <Menu.Item class="ns-item" @click="record('Menu: Copy')">Copy</Menu.Item>
                      <Menu.SubmenuRoot>
                        <Menu.SubmenuTrigger class="ns-item">Share ▸</Menu.SubmenuTrigger>
                        <Menu.Portal>
                          <Menu.Positioner class="ns-positioner">
                            <Menu.Popup class="ns-popup">
                              <Menu.Item class="ns-item" @click="record('Menu: Email')">
                                Email
                              </Menu.Item>
                              <Menu.Item class="ns-item" @click="record('Menu: Link')">
                                Copy link
                              </Menu.Item>
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.SubmenuRoot>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>

              <Popover.Root>
                <Popover.Trigger class="ns-btn">Popover</Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner class="ns-positioner" :side-offset="4">
                    <Popover.Popup class="ns-popup ns-padded">
                      <Popover.Title class="ns-title">Popover</Popover.Title>
                      <Menu.Root>
                        <Menu.Trigger class="ns-btn">Menu in popover</Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Positioner class="ns-positioner" :side-offset="4">
                            <Menu.Popup class="ns-popup">
                              <Menu.Item class="ns-item" @click="record('Popover menu: Rename')">
                                Rename
                              </Menu.Item>
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.Root>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>

              <Combobox.Root
                :items="cities"
                @value-change="(value: unknown) => record(`Combobox: ${String(value)}`)"
              >
                <Combobox.Input class="ns-input" placeholder="City" aria-label="City" />
                <Combobox.Portal>
                  <Combobox.Positioner class="ns-positioner" :side-offset="4">
                    <Combobox.Popup class="ns-popup">
                      <Combobox.Empty class="ns-item">No cities</Combobox.Empty>
                      <Combobox.List v-slot="{ item }">
                        <Combobox.Item class="ns-item" :value="item">{{ item }}</Combobox.Item>
                      </Combobox.List>
                    </Combobox.Popup>
                  </Combobox.Positioner>
                </Combobox.Portal>
              </Combobox.Root>

              <button class="ns-btn" @click="notify('the layers dialog')">Show toast</button>
            </div>
            <Dialog.Close class="ns-btn">Close</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section class="demo-section">
      <h3>Event log</h3>
      <ul class="ns-log">
        <li v-for="(entry, i) in log" :key="i">{{ entry }}</li>
      </ul>
    </section>

    <Toast.Portal>
      <Toast.Viewport class="ns-viewport">
        <ToastList />
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>

<style>
.ns-btn,
.ns-input {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
}
.ns-trigger {
  min-width: 140px;
  justify-content: space-between;
}
.ns-trigger[data-popup-open],
.ns-btn[data-popup-open] {
  background: #f4f4f5;
}
.ns-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 12px 0;
}
.ns-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.25);
}
.ns-backdrop:has(~ .ns-dialog[data-nested-dialog-open]) {
  background: transparent;
}
.ns-dialog {
  position: fixed;
  top: 50%;
  left: 50%;
  width: min(480px, 90vw);
  padding: 20px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 10px 40px rgb(0 0 0 / 0.2);
  transform: translate(-50%, -50%) scale(calc(1 - 0.05 * var(--nested-dialogs)));
  transform-origin: top center;
  transition: transform 150ms;
}
.ns-dialog[data-nested] {
  margin-top: 32px;
}
.ns-title {
  margin: 0 0 4px;
  font-size: 16px;
}
.ns-positioner {
  z-index: 20;
  outline: 0;
}
.ns-popup {
  min-width: var(--anchor-width, 140px);
  padding: 4px;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.15);
  outline: 0;
}
.ns-padded {
  padding: 12px;
}
.ns-item {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 10px;
  border-radius: 4px;
  outline: 0;
  cursor: default;
}
.ns-item[data-highlighted] {
  background: #f4f4f5;
}
.ns-indicator {
  width: 12px;
}
.ns-viewport {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 300px;
}
.ns-toast {
  padding: 12px;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.15);
}
.ns-toast[data-limited] {
  display: none;
}
.ns-toast-title {
  font-weight: 600;
}
.ns-log {
  min-height: 24px;
  font-family: monospace;
  font-size: 12px;
}
@media (max-width: 640px) {
  .ns-dialog {
    top: 12px;
    transform: translate(-50%, 0) scale(calc(1 - 0.05 * var(--nested-dialogs)));
  }
  .ns-row {
    margin: 8px 0;
  }
  .ns-viewport {
    left: 8px;
    right: 8px;
    bottom: 8px;
    width: auto;
    gap: 4px;
  }
  .ns-toast {
    padding: 6px 10px;
  }
  .ns-toast > * {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .ns-toast .ns-row {
    margin: 0 0 0 auto;
    flex-wrap: nowrap;
  }
  .ns-toast-description {
    display: none;
  }
}
</style>
