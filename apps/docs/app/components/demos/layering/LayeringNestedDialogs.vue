<script setup lang="ts">
import { AlertDialog, Dialog } from 'base-vui'
import { computed, ref } from 'vue'

const plans = [
  { id: 'hobby', name: 'Hobby', price: '$0' },
  { id: 'pro', name: 'Pro', price: '$20' },
  { id: 'team', name: 'Team', price: '$60' },
]
const current = ref('pro')
const selected = ref('team')
const changeOpen = ref(false)

function switchPlan() {
  current.value = selected.value
  changeOpen.value = false
}
const currentPlan = computed(() => plans.find((plan) => plan.id === current.value)!)
const selectedPlan = computed(() => plans.find((plan) => plan.id === selected.value)!)
</script>

<template>
  <div class="layering-stack">
    <Dialog.Root>
      <Dialog.Trigger class="button">Billing</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup layering-nested-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Billing</Dialog.Title>
            <Dialog.Description class="dialog-description">
              You are on the {{ currentPlan.name }} plan.
            </Dialog.Description>
          </div>
          <dl class="dialog-body layering-summary">
            <dt>Next invoice</dt>
            <dd>{{ currentPlan.price }} on January 1</dd>
            <dt>Payment method</dt>
            <dd>Visa ending in 4242</dd>
          </dl>
          <div class="dialog-footer">
            <Dialog.Close class="button">Close</Dialog.Close>
            <Dialog.Root v-model:open="changeOpen">
              <Dialog.Trigger class="button" data-variant="primary">Change plan</Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Popup class="dialog-popup layering-nested-popup">
                  <div class="dialog-header">
                    <Dialog.Title class="dialog-title">Change plan</Dialog.Title>
                    <Dialog.Description class="dialog-description">
                      The new plan starts with the next billing cycle.
                    </Dialog.Description>
                  </div>
                  <fieldset class="dialog-body layering-plans">
                    <legend class="layering-plans-legend">Plan</legend>
                    <label v-for="plan in plans" :key="plan.id" class="layering-plan">
                      <input v-model="selected" type="radio" name="plan" :value="plan.id" />
                      <span class="layering-plan-name">{{ plan.name }}</span>
                      <span class="layering-plan-price">{{ plan.price }} / month</span>
                    </label>
                  </fieldset>
                  <div class="dialog-footer">
                    <Dialog.Close class="button">Cancel</Dialog.Close>
                    <AlertDialog.Root>
                      <AlertDialog.Trigger
                        class="button"
                        data-variant="primary"
                        :disabled="selected === current"
                      >
                        Continue
                      </AlertDialog.Trigger>
                      <AlertDialog.Portal>
                        <AlertDialog.Popup
                          class="dialog-popup layering-nested-popup"
                          data-size="sm"
                        >
                          <div class="dialog-header layering-alert-header">
                            <AlertDialog.Title class="dialog-title">
                              Switch to {{ selectedPlan.name }}?
                            </AlertDialog.Title>
                            <AlertDialog.Description class="dialog-description">
                              Your next invoice will be {{ selectedPlan.price }}.
                            </AlertDialog.Description>
                          </div>
                          <div class="dialog-footer">
                            <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
                            <AlertDialog.Close
                              class="button"
                              data-variant="primary"
                              @click="switchPlan"
                            >
                              Switch plan
                            </AlertDialog.Close>
                          </div>
                        </AlertDialog.Popup>
                      </AlertDialog.Portal>
                    </AlertDialog.Root>
                  </div>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Plan: <output data-testid="layering-plan">{{ currentPlan.name }}</output>
    </p>
  </div>
</template>
