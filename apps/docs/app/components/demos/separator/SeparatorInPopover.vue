<script setup lang="ts">
import { Popover, Separator } from 'base-vui-core'
import { PhShoppingCart } from '@phosphor-icons/vue'
import { computed } from 'vue'

const items = [
  { id: 'keyboard', name: 'Mechanical keyboard', detail: 'Tactile, US layout', price: 149 },
  { id: 'stand', name: 'Laptop stand', detail: 'Aluminium, silver', price: 59 },
  { id: 'cable', name: 'USB-C cable', detail: '2 m, braided', price: 19 },
]

const subtotal = computed(() => items.reduce((sum, item) => sum + item.price, 0))
const shipping = 0
const format = (value: number) => (value === 0 ? 'Free' : `$${value.toFixed(2)}`)
</script>

<template>
  <Popover.Root>
    <Popover.Trigger class="button">
      <PhShoppingCart :size="16" />
      Cart ({{ items.length }})
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup class="popup separator-cart">
          <Popover.Title class="separator-cart-title">Your cart</Popover.Title>
          <Separator class="separator" />
          <ul class="separator-cart-items">
            <li v-for="item in items" :key="item.id" class="separator-cart-item">
              <span class="separator-cart-name">{{ item.name }}</span>
              <span class="separator-cart-price">{{ format(item.price) }}</span>
              <span class="separator-cart-detail">{{ item.detail }}</span>
            </li>
          </ul>
          <Separator class="separator" />
          <dl class="separator-cart-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{{ format(subtotal) }}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{{ format(shipping) }}</dd>
            </div>
            <div class="separator-cart-total">
              <dt>Total</dt>
              <dd>{{ format(subtotal + shipping) }}</dd>
            </div>
          </dl>
          <Popover.Close class="button separator-cart-checkout" data-variant="primary">
            Checkout
          </Popover.Close>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
