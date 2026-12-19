<script setup lang="ts">
import { Drawer } from 'base-vui-core'
import { ref } from 'vue'

const frame = ref<HTMLElement | null>(null)
</script>

<template>
  <div ref="frame" class="drawer-frame">
    <Drawer.Provider>
      <Drawer.IndentBackground class="drawer-indent-background" />
      <Drawer.Indent class="drawer-indent">
        <div class="drawer-frame-app">
          <div class="drawer-frame-bar">
            Cart
            <Drawer.Root :modal="false">
              <Drawer.Trigger class="button" data-variant="primary" data-size="sm">
                Checkout
              </Drawer.Trigger>
              <Drawer.Portal :container="frame">
                <Drawer.Viewport>
                  <Drawer.Popup class="drawer-sheet">
                    <div class="drawer-handle" />
                    <Drawer.Content class="drawer-content">
                      <div class="drawer-heading">
                        <Drawer.Title class="drawer-title">Pay ₺1.240</Drawer.Title>
                        <Drawer.Description class="drawer-description">
                          Charged to the card ending in 4242.
                        </Drawer.Description>
                      </div>
                      <Drawer.Close class="button" data-variant="primary"
                        >Confirm payment</Drawer.Close
                      >
                    </Drawer.Content>
                  </Drawer.Popup>
                </Drawer.Viewport>
              </Drawer.Portal>
            </Drawer.Root>
          </div>
          <div class="drawer-frame-body">
            <div class="drawer-frame-card">
              <strong>Ceramic mug</strong>
              2 × ₺320
            </div>
            <div class="drawer-frame-card">
              <strong>Linen tea towel</strong>
              1 × ₺600
            </div>
          </div>
        </div>
      </Drawer.Indent>
    </Drawer.Provider>
  </div>
</template>
