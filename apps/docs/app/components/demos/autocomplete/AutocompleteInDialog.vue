<script setup lang="ts">
import { Autocomplete, Dialog } from 'base-vui-core'
import { PhUser } from '@phosphor-icons/vue'
import { ref } from 'vue'

const people = [
  'Ada Lovelace',
  'Alan Turing',
  'Barbara Liskov',
  'Donald Knuth',
  'Grace Hopper',
  'Katherine Johnson',
  'Linus Torvalds',
  'Margaret Hamilton',
]

const name = ref('')
const invited = ref<string[]>(['Grace Hopper'])

function invite() {
  const person = name.value.trim()
  if (person && !invited.value.includes(person)) invited.value.push(person)
  name.value = ''
}
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Share roadmap</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Share roadmap</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Invite people by name. They can edit right away.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <form class="autocomplete-invite" @submit.prevent="invite">
            <Autocomplete.Root v-model="name" :items="people">
              <Autocomplete.Input class="input" placeholder="Name" aria-label="Person" />
              <Autocomplete.Portal>
                <Autocomplete.Positioner class="positioner" :side-offset="6">
                  <Autocomplete.Popup class="popup autocomplete-popup">
                    <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
                      <Autocomplete.Item :value="item" class="popup-item">
                        {{ item }}
                      </Autocomplete.Item>
                    </Autocomplete.List>
                  </Autocomplete.Popup>
                </Autocomplete.Positioner>
              </Autocomplete.Portal>
            </Autocomplete.Root>
            <button type="submit" class="button" data-variant="primary">Invite</button>
          </form>
          <ul class="autocomplete-people" aria-label="People with access">
            <li v-for="person in invited" :key="person" class="autocomplete-person">
              <PhUser :size="14" />
              {{ person }}
            </li>
          </ul>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Done</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
