<script setup lang="ts">
import { Drawer, type DrawerOpenChangeDetails } from 'base-vui-core'
import { PhX } from '@phosphor-icons/vue'
import { ref } from 'vue'

const open = ref(false)
const name = ref('Ada Kaya')
const reason = ref('none')

function onOpenChange(_: boolean, details: DrawerOpenChangeDetails) {
  reason.value = details.reason
}

function save() {
  open.value = false
  reason.value = 'saved'
}
</script>

<template>
  <Drawer.Root v-model:open="open" swipe-direction="right" @open-change="onOpenChange">
    <Drawer.Trigger class="button">Edit profile</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-panel">
          <div class="drawer-header">
            <div class="drawer-heading">
              <Drawer.Title class="drawer-title">Edit profile</Drawer.Title>
              <Drawer.Description class="drawer-description">
                Your name is shown on comments and deployments.
              </Drawer.Description>
            </div>
            <Drawer.Close
              class="button"
              data-variant="ghost"
              data-shape="square"
              data-size="sm"
              aria-label="Close"
            >
              <PhX :size="16" />
            </Drawer.Close>
          </div>
          <form class="drawer-content" @submit.prevent="save">
            <label class="field">
              <span class="field-label">Display name</span>
              <input v-model="name" class="input" autocomplete="name" required />
            </label>
            <button type="submit" class="button" data-variant="primary">Save changes</button>
          </form>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
  <p class="demo-readout">
    Open: <output data-testid="profile-open">{{ open ? 'yes' : 'no' }}</output>, last change:
    <output data-testid="profile-reason">{{ reason }}</output>
  </p>
</template>
