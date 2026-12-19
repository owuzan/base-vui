<script setup lang="ts">
import { definePageMeta } from '#imports'
import { Combobox, createToastManager, Dialog, Menu, Toast } from 'base-vui-core'
import { ref } from 'vue'
import FruitSelect from '~/components/harness/FruitSelect.vue'
import ScenarioToasts from '~/components/harness/ScenarioToasts.vue'

definePageMeta({ layout: 'harness' })

const toastManager = createToastManager()
const fruit = ref<string | null>(null)
const innerFruit = ref<string | null>(null)
const last = ref('')
let count = 0

function notify(from: string) {
  toastManager.add({ title: `Toast ${++count}`, description: `From ${from}`, timeout: 0 })
}
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <h1>Layered scenarios</h1>
    <p>
      Fruit: <output data-testid="fruit">{{ fruit }}</output>, inner fruit:
      <output data-testid="inner-fruit">{{ innerFruit }}</output>, last:
      <output data-testid="last">{{ last }}</output>
    </p>

    <section>
      <h2>Select inside Dialog, toast while open</h2>
      <Dialog.Root>
        <Dialog.Trigger>Open select dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Popup>
            <Dialog.Title>Select dialog</Dialog.Title>
            <FruitSelect v-model="fruit" label="Fruit" />
            <button type="button" @click="notify('select dialog')">Show toast</button>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section>
      <h2>Dialog inside Dialog</h2>
      <Dialog.Root>
        <Dialog.Trigger>Open outer dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Popup>
            <Dialog.Title>Outer dialog</Dialog.Title>
            <Dialog.Root>
              <Dialog.Trigger>Open inner dialog</Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Popup>
                  <Dialog.Title>Inner dialog</Dialog.Title>
                  <FruitSelect v-model="innerFruit" label="Inner fruit" />
                  <Dialog.Close>Close inner</Dialog.Close>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>
            <Dialog.Close>Close outer</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section>
      <h2>Menu and Combobox inside Dialog</h2>
      <Dialog.Root>
        <Dialog.Trigger>Open layers dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Popup>
            <Dialog.Title>Layers dialog</Dialog.Title>
            <Menu.Root>
              <Menu.Trigger>Actions</Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner>
                  <Menu.Popup>
                    <Menu.Item @click="last = 'Rename'">Rename</Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
            <Combobox.Root
              :items="['Ankara', 'Berlin', 'Tokyo']"
              @value-change="(value: unknown) => (last = `City ${String(value)}`)"
            >
              <Combobox.Input aria-label="City" placeholder="City" />
              <Combobox.Portal>
                <Combobox.Positioner>
                  <Combobox.Popup>
                    <Combobox.List v-slot="{ item }">
                      <Combobox.Item :value="item">{{ item }}</Combobox.Item>
                    </Combobox.List>
                  </Combobox.Popup>
                </Combobox.Positioner>
              </Combobox.Portal>
            </Combobox.Root>
            <Dialog.Close>Close layers</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <Toast.Portal>
      <Toast.Viewport><ScenarioToasts /></Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
