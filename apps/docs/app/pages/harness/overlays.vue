<script setup lang="ts">
import { definePageMeta } from '#imports'
import {
  AlertDialog,
  Autocomplete,
  Combobox,
  ContextMenu,
  Dialog,
  Drawer,
  Listbox,
  Menu,
  Menubar,
  NavigationMenu,
  Popover,
  PreviewCard,
  Select,
  Tooltip,
} from '@owuzan/vue-base'
import { ref } from 'vue'

definePageMeta({ layout: 'harness' })

const fruits = ['Apple', 'Banana', 'Cherry']
const fruit = ref<string | null>(null)
const city = ref<string | null>(null)
const tag = ref('')
const song = ref<string | null>(null)
const last = ref('')
</script>

<template>
  <div>
    <h1>Overlays</h1>
    <p>
      Last action: <output data-testid="last">{{ last }}</output>
    </p>

    <section>
      <h2>Dialog</h2>
      <Dialog.Root>
        <Dialog.Trigger>Open dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Popup>
            <Dialog.Title>Dialog</Dialog.Title>
            <Dialog.Description>A modal dialog.</Dialog.Description>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section>
      <h2>Dialog open by default</h2>
      <Dialog.Root default-open :modal="false">
        <Dialog.Trigger>Toggle initial dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Popup>
            <Dialog.Title>Initially open</Dialog.Title>
            <Dialog.Close>Close initial</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>

    <section>
      <h2>Alert dialog</h2>
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop />
          <AlertDialog.Popup>
            <AlertDialog.Title>Delete item?</AlertDialog.Title>
            <AlertDialog.Close>Cancel</AlertDialog.Close>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>

    <section>
      <h2>Drawer</h2>
      <Drawer.Root>
        <Drawer.Trigger>Open drawer</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop />
          <Drawer.Viewport>
            <Drawer.Popup>
              <Drawer.Content>
                <Drawer.Title>Drawer</Drawer.Title>
                <Drawer.Close>Close drawer</Drawer.Close>
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </section>

    <section>
      <h2>Popover</h2>
      <Popover.Root>
        <Popover.Trigger>Open popover</Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner :side-offset="4">
            <Popover.Popup>
              <Popover.Arrow />
              <Popover.Title>Popover</Popover.Title>
              <Popover.Close>Close popover</Popover.Close>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </section>

    <section>
      <h2>Tooltip</h2>
      <Tooltip.Provider>
        <Tooltip.Root>
          <Tooltip.Trigger>Hover me</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner>
              <Tooltip.Popup>Tooltip text</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    </section>

    <section>
      <h2>Preview card</h2>
      <PreviewCard.Root>
        <PreviewCard.Trigger href="#preview">Preview link</PreviewCard.Trigger>
        <PreviewCard.Portal>
          <PreviewCard.Positioner>
            <PreviewCard.Popup>Preview card</PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>
    </section>

    <section>
      <h2>Menu</h2>
      <Menu.Root>
        <Menu.Trigger>Open menu</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner>
            <Menu.Popup>
              <Menu.Item @click="last = 'Copy'">Copy</Menu.Item>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner>
                    <Menu.Popup>
                      <Menu.Item @click="last = 'Email'">Email</Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </section>

    <section>
      <h2>Context menu</h2>
      <ContextMenu.Root>
        <ContextMenu.Trigger>Right click here</ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner>
            <ContextMenu.Popup>
              <ContextMenu.Item @click="last = 'Context copy'">Context copy</ContextMenu.Item>
            </ContextMenu.Popup>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </section>

    <section>
      <h2>Menubar</h2>
      <Menubar>
        <Menu.Root v-for="name in ['File', 'Edit']" :key="name">
          <Menu.Trigger>{{ name }}</Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup>
                <Menu.Item @click="last = `${name}: New`">New</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </Menubar>
    </section>

    <section>
      <h2>Select</h2>
      <Select.Root v-model="fruit">
        <Select.Trigger aria-label="Fruit"><Select.Value placeholder="Fruit" /></Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Popup>
              <Select.List>
                <Select.Item v-for="item in fruits" :key="item" :value="item">
                  <Select.ItemText>{{ item }}</Select.ItemText>
                </Select.Item>
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <output data-testid="select-state">{{ fruit }}</output>
    </section>

    <section>
      <h2>Combobox</h2>
      <Combobox.Root v-model="city" :items="['Ankara', 'Berlin', 'Tokyo']">
        <Combobox.Input aria-label="City" placeholder="City" />
        <Combobox.Portal>
          <Combobox.Positioner>
            <Combobox.Popup>
              <Combobox.Empty>No cities</Combobox.Empty>
              <Combobox.List v-slot="{ item }">
                <Combobox.Item :value="item">{{ item }}</Combobox.Item>
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </section>

    <section>
      <h2>Autocomplete</h2>
      <Autocomplete.Root v-model="tag" :items="['feature', 'fix', 'docs']">
        <Autocomplete.Input aria-label="Tag" placeholder="Tag" />
        <Autocomplete.Portal>
          <Autocomplete.Positioner>
            <Autocomplete.Popup>
              <Autocomplete.List v-slot="{ item }">
                <Autocomplete.Item :value="item">{{ item }}</Autocomplete.Item>
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
    </section>

    <section>
      <h2>Listbox</h2>
      <Listbox.Root v-model="song">
        <Listbox.Label>Songs</Listbox.Label>
        <Listbox.List>
          <Listbox.Item v-for="item in ['One', 'Two']" :key="item" :value="item">
            {{ item }}
          </Listbox.Item>
        </Listbox.List>
      </Listbox.Root>
    </section>

    <section>
      <h2>Navigation menu</h2>
      <NavigationMenu.Root>
        <NavigationMenu.List>
          <NavigationMenu.Item value="guides">
            <NavigationMenu.Trigger>Guides <NavigationMenu.Icon /></NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Link href="#getting-started">Getting started</NavigationMenu.Link>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
          <NavigationMenu.Item>
            <NavigationMenu.Link href="#about">About</NavigationMenu.Link>
          </NavigationMenu.Item>
        </NavigationMenu.List>
        <NavigationMenu.Portal>
          <NavigationMenu.Positioner>
            <NavigationMenu.Popup><NavigationMenu.Viewport /></NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>
    </section>
  </div>
</template>
