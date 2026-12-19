<script setup lang="ts">
import { DirectionProvider, Menu } from 'base-vui-core'
import { PhCaretDown, PhCaretLeft, PhCopy, PhFolderSimple, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const folders = [
  { id: 'drafts', name: 'المسودات' },
  { id: 'q3-planning', name: 'تخطيط الربع الثالث' },
  { id: 'shared', name: 'مشترك معي' },
]
const lastAction = ref('none')
</script>

<template>
  <div dir="rtl" class="direction-provider-frame">
    <DirectionProvider direction="rtl">
      <Menu.Root>
        <Menu.Trigger class="button menu-trigger">
          المستند
          <PhCaretDown :size="14" class="menu-trigger-icon" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner dir="rtl" class="positioner" :side-offset="6">
            <Menu.Popup class="popup menu-popup">
              <Menu.Item class="popup-item menu-item" @click="lastAction = 'تكرار'">
                <PhCopy :size="16" class="menu-item-icon" />
                تكرار
              </Menu.Item>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger class="popup-item menu-item menu-submenu-trigger">
                  <PhFolderSimple :size="16" class="menu-item-icon" />
                  نقل إلى
                  <PhCaretLeft :size="14" class="menu-item-end" />
                </Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner dir="rtl" class="positioner" :align-offset="-6">
                    <Menu.Popup class="popup menu-popup">
                      <Menu.Item
                        v-for="folder in folders"
                        :key="folder.id"
                        class="popup-item menu-item"
                        @click="lastAction = folder.name"
                      >
                        {{ folder.name }}
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
              <Menu.Separator class="popup-separator" />
              <Menu.Item
                class="popup-item menu-item"
                data-variant="danger"
                @click="lastAction = 'حذف'"
              >
                <PhTrash :size="16" class="menu-item-icon" />
                حذف
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </DirectionProvider>
  </div>
  <p class="demo-readout">
    Last action: <output data-testid="menu-action">{{ lastAction }}</output>
  </p>
</template>
