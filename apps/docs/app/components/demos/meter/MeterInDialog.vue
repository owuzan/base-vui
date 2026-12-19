<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Meter,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { computed, defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const gigabytes = { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 } as const
const quota = 50

const folders = ref([
  { name: 'Photos', size: 21.4 },
  { name: 'Backups', size: 14.2 },
  { name: 'Cache', size: 9.6 },
])
const used = computed(() => folders.value.reduce((sum, folder) => sum + folder.size, 0))
const cache = computed(() => folders.value.find((folder) => folder.name === 'Cache')!)

function clearCache() {
  const freed = cache.value.size
  cache.value.size = 0
  toastManager.add({
    type: 'success',
    title: 'Cache cleared',
    description: `Freed ${freed.toFixed(1)} GB of storage.`,
  })
}

const ToastList = defineComponent({
  slots: Object as SlotsType<{ default: { toasts: ToastObject[] } }>,
  setup(_, { slots }) {
    const { toasts } = useToastManager()
    return () => slots.default({ toasts: toasts.value })
  },
})
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <Dialog.Root>
      <Dialog.Trigger class="button">Manage storage</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Storage</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Your plan includes {{ quota }} GB. Clearing the cache does not remove any files.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <Meter.Root
              :value="used"
              :max="quota"
              :format="gigabytes"
              locale="en-US"
              class="meter"
              data-size="lg"
            >
              <Meter.Label class="meter-label">Used</Meter.Label>
              <Meter.Value v-slot="{ formattedValue }" class="meter-value">
                {{ formattedValue }} of {{ quota }} GB
              </Meter.Value>
              <Meter.Track class="meter-track">
                <Meter.Indicator class="meter-indicator" />
              </Meter.Track>
            </Meter.Root>
            <div class="meter-breakdown">
              <Meter.Root
                v-for="folder in folders"
                :key="folder.name"
                :value="folder.size"
                :max="quota"
                :format="gigabytes"
                locale="en-US"
                class="meter"
                data-size="sm"
              >
                <Meter.Label class="meter-label">{{ folder.name }}</Meter.Label>
                <Meter.Value class="meter-value" />
                <Meter.Track class="meter-track">
                  <Meter.Indicator class="meter-indicator" />
                </Meter.Track>
              </Meter.Root>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Close</Dialog.Close>
            <button
              type="button"
              class="button"
              data-variant="primary"
              :disabled="cache.size === 0"
              @click="clearCache"
            >
              Clear cache
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content">
              <Toast.Title class="toast-title" />
              <Toast.Description class="toast-description" />
            </Toast.Content>
            <Toast.Close class="toast-close" aria-label="Dismiss notification">
              <PhX :size="12" />
            </Toast.Close>
          </Toast.Root>
        </ToastList>
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
