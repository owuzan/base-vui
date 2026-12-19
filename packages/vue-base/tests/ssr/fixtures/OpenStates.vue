<script setup lang="ts">
import {
  Accordion,
  AlertDialog,
  Collapsible,
  Combobox,
  ContextMenu,
  createToastManager,
  Dialog,
  Drawer,
  Menu,
  NavigationMenu,
  Popover,
  PreviewCard,
  Select,
  Tabs,
  Toast,
  Tooltip,
  useToastManager,
} from 'base-vui-core'
import { defineComponent, h } from 'vue'

const toastManager = createToastManager()

const AddToast = defineComponent({
  setup() {
    useToastManager().add({ title: 'Saved', description: 'Added during setup' })
    return () => null
  },
})

const ToastList = defineComponent({
  setup() {
    const { toasts } = useToastManager()
    return () =>
      toasts.value.map((toast) =>
        h(Toast.Root, { key: toast.id, toast }, () =>
          h(Toast.Content, () => [h(Toast.Title), h(Toast.Description), h(Toast.Close, () => 'x')]),
        ),
      )
  },
})
const fruits = ['Apple', 'Banana', 'Cherry']
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <Dialog.Root default-open>
      <Dialog.Trigger>Dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Title>Open dialog</Dialog.Title>
          <Dialog.Description>Rendered open</Dialog.Description>
          <Select.Root default-open default-value="Banana">
            <Select.Trigger><Select.Value /></Select.Trigger>
            <Select.Portal>
              <Select.Positioner>
                <Select.Popup>
                  <Select.List>
                    <Select.Item v-for="f in fruits" :key="f" :value="f">
                      <Select.ItemText>{{ f }}</Select.ItemText>
                    </Select.Item>
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>

    <AlertDialog.Root default-open>
      <AlertDialog.Trigger>Alert</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Popup>
          <AlertDialog.Title>Alert</AlertDialog.Title>
          <AlertDialog.Close>OK</AlertDialog.Close>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>

    <Drawer.Root default-open>
      <Drawer.Trigger>Drawer</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Viewport>
          <Drawer.Popup>
            <Drawer.Content><Drawer.Title>Drawer</Drawer.Title></Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>

    <Popover.Root default-open>
      <Popover.Trigger>Popover</Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner>
          <Popover.Popup>
            <Popover.Arrow />
            <Popover.Title>Popover</Popover.Title>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>

    <Menu.Root default-open>
      <Menu.Trigger>Menu</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Item>One</Menu.Item>
            <Menu.SubmenuRoot default-open>
              <Menu.SubmenuTrigger>More</Menu.SubmenuTrigger>
              <Menu.Portal>
                <Menu.Positioner>
                  <Menu.Popup><Menu.Item>Nested</Menu.Item></Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.SubmenuRoot>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>

    <ContextMenu.Root default-open>
      <ContextMenu.Trigger>Context area</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner>
          <ContextMenu.Popup><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>

    <Combobox.Root :items="fruits" default-open>
      <Combobox.Input placeholder="Fruit" />
      <Combobox.Portal>
        <Combobox.Positioner>
          <Combobox.Popup>
            <Combobox.List>
              <template #default="{ item }">
                <Combobox.Item :key="item" :value="item">{{ item }}</Combobox.Item>
              </template>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>

    <Tooltip.Provider>
      <Tooltip.Root default-open>
        <Tooltip.Trigger>Tooltip</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>Tip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>

    <PreviewCard.Root default-open>
      <PreviewCard.Trigger href="#">Preview</PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner>
          <PreviewCard.Popup>Card</PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>

    <NavigationMenu.Root default-value="one">
      <NavigationMenu.List>
        <NavigationMenu.Item value="one">
          <NavigationMenu.Trigger>One</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Link href="#">Link</NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner>
          <NavigationMenu.Popup><NavigationMenu.Viewport /></NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>

    <Collapsible.Root default-open>
      <Collapsible.Trigger>Collapsible</Collapsible.Trigger>
      <Collapsible.Panel>Panel</Collapsible.Panel>
    </Collapsible.Root>

    <Accordion.Root :default-value="['a']">
      <Accordion.Item value="a">
        <Accordion.Header><Accordion.Trigger>A</Accordion.Trigger></Accordion.Header>
        <Accordion.Panel>Panel A</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>

    <Tabs.Root default-value="b">
      <Tabs.List>
        <Tabs.Tab value="a">A</Tabs.Tab>
        <Tabs.Tab value="b">B</Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Panel value="a">Panel A</Tabs.Panel>
      <Tabs.Panel value="b">Panel B</Tabs.Panel>
    </Tabs.Root>

    <AddToast />
    <Toast.Portal>
      <Toast.Viewport><ToastList /></Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
