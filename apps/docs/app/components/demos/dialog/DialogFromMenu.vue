<script setup lang="ts">
import { Dialog, Menu } from 'base-vui-core'
import { PhDotsThree } from '@phosphor-icons/vue'
import { ref } from 'vue'

const dialogOpen = ref(false)
const domain = ref('shop.acme.dev')
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button" data-shape="square" aria-label="Domain actions">
      <PhDotsThree :size="18" weight="bold" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" align="start" :side-offset="6">
        <Menu.Popup class="popup">
          <Menu.Item class="popup-item">Copy URL</Menu.Item>
          <Menu.Item class="popup-item" @click="dialogOpen = true">View DNS records…</Menu.Item>
          <Menu.Separator class="popup-separator" />
          <Menu.Item class="popup-item" disabled>Remove domain</Menu.Item>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>

  <Dialog.Root v-model:open="dialogOpen">
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup" data-size="lg">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">DNS records</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Add these records at your DNS provider to verify {{ domain }}.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <dl class="dialog-records">
            <dt>Type</dt>
            <dd>CNAME</dd>
            <dt>Name</dt>
            <dd>shop</dd>
            <dt>Target</dt>
            <dd>acme-storefront.pages.dev</dd>
          </dl>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Close</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
