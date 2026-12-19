<script setup lang="ts">
import { Avatar, Menu } from 'base-vui-core'
import { PhCaretRight, PhCheck, PhGear, PhSignOut, PhUserCircle } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const accounts = [
  {
    id: 'maya',
    name: 'Maya Collins',
    email: 'maya@northwind.dev',
    initials: 'MC',
    photo: '/avatars/maya.jpg',
  },
  {
    id: 'marco',
    name: 'Marco Silva',
    email: 'marco@studio.io',
    initials: 'MS',
    photo: '/avatars/marco.jpg',
  },
  {
    id: 'priya',
    name: 'Priya Shah',
    email: 'priya@acme.co',
    initials: 'PS',
    photo: undefined,
  },
]

const accountId = ref('maya')
const account = computed(() => accounts.find((item) => item.id === accountId.value)!)
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="avatar-menu-trigger" aria-label="Account menu">
      <Avatar.Root class="avatar">
        <Avatar.Image :src="account.photo" alt="" class="avatar-image" />
        <Avatar.Fallback class="avatar-fallback">{{ account.initials }}</Avatar.Fallback>
      </Avatar.Root>
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" align="end" :side-offset="8">
        <Menu.Popup class="popup menu-popup avatar-menu-popup">
          <div class="avatar-menu-header">
            <Avatar.Root class="avatar">
              <Avatar.Image :src="account.photo" alt="" class="avatar-image" />
              <Avatar.Fallback class="avatar-fallback">{{ account.initials }}</Avatar.Fallback>
            </Avatar.Root>
            <div class="avatar-menu-identity">
              <span class="avatar-name">{{ account.name }}</span>
              <span class="avatar-email">{{ account.email }}</span>
            </div>
          </div>
          <Menu.Separator class="popup-separator" />
          <Menu.Item class="popup-item menu-item">
            <PhUserCircle :size="16" class="menu-item-icon" />
            Profile
          </Menu.Item>
          <Menu.Item class="popup-item menu-item">
            <PhGear :size="16" class="menu-item-icon" />
            Settings
          </Menu.Item>
          <Menu.SubmenuRoot>
            <Menu.SubmenuTrigger class="popup-item menu-item menu-submenu-trigger">
              Switch account
              <PhCaretRight :size="14" class="menu-item-end" />
            </Menu.SubmenuTrigger>
            <Menu.Portal>
              <Menu.Positioner class="positioner" :align-offset="-6">
                <Menu.Popup class="popup menu-popup">
                  <Menu.RadioGroup v-model="accountId">
                    <Menu.RadioItem
                      v-for="item in accounts"
                      :key="item.id"
                      :value="item.id"
                      class="popup-item menu-item avatar-menu-account"
                    >
                      <Avatar.Root class="avatar" data-size="sm">
                        <Avatar.Image :src="item.photo" alt="" class="avatar-image" />
                        <Avatar.Fallback class="avatar-fallback">
                          {{ item.initials }}
                        </Avatar.Fallback>
                      </Avatar.Root>
                      {{ item.name }}
                      <Menu.RadioItemIndicator class="avatar-menu-check">
                        <PhCheck :size="16" />
                      </Menu.RadioItemIndicator>
                    </Menu.RadioItem>
                  </Menu.RadioGroup>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.SubmenuRoot>
          <Menu.Separator class="popup-separator" />
          <Menu.Item class="popup-item menu-item">
            <PhSignOut :size="16" class="menu-item-icon" />
            Sign out
          </Menu.Item>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
  <p class="demo-readout">
    Signed in as: <output data-testid="account">{{ account.name }}</output>
  </p>
</template>
