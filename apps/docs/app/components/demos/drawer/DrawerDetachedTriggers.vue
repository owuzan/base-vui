<script setup lang="ts">
import { Drawer } from 'base-vui-core'

interface Invoice {
  id: string
  customer: string
  amount: string
  due: string
  status: string
}

const invoices: Invoice[] = [
  { id: 'INV-1042', customer: 'Northwind', amount: '$1,280.00', due: 'Jan 4', status: 'Overdue' },
  { id: 'INV-1043', customer: 'Globex', amount: '$640.00', due: 'Jan 12', status: 'Sent' },
  { id: 'INV-1044', customer: 'Initech', amount: '$2,150.00', due: 'Jan 20', status: 'Draft' },
]

const invoiceDrawer = Drawer.createHandle<Invoice>()
</script>

<template>
  <div class="drawer-order">
    <div v-for="invoice in invoices" :key="invoice.id" class="drawer-order-row">
      <span>{{ invoice.customer }}</span>
      <span class="badge">{{ invoice.id }}</span>
      <Drawer.Trigger
        :handle="invoiceDrawer"
        :payload="invoice"
        class="button"
        data-size="sm"
        :aria-label="`View ${invoice.id}`"
      >
        View
      </Drawer.Trigger>
    </div>
  </div>

  <Drawer.Root v-slot="{ payload }" :handle="invoiceDrawer" swipe-direction="right">
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-panel">
          <Drawer.Content v-if="payload" class="drawer-content">
            <div class="drawer-heading">
              <Drawer.Title class="drawer-title">{{ payload.id }}</Drawer.Title>
              <Drawer.Description class="drawer-description">
                Billed to {{ payload.customer }}.
              </Drawer.Description>
            </div>
            <dl class="drawer-details">
              <dt>Amount</dt>
              <dd>{{ payload.amount }}</dd>
              <dt>Due</dt>
              <dd>{{ payload.due }}</dd>
              <dt>Status</dt>
              <dd>{{ payload.status }}</dd>
            </dl>
          </Drawer.Content>
          <div class="drawer-footer">
            <Drawer.Close class="button">Close</Drawer.Close>
          </div>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
