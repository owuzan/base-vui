<script setup lang="ts">
import { Popover } from 'base-vui-core'

interface Member {
  initials: string
  name: string
  role: string
  email: string
  timezone: string
}

const members: Member[] = [
  {
    initials: 'AL',
    name: 'Ada Lovelace',
    role: 'Engineering lead',
    email: 'ada@acme.dev',
    timezone: 'London (GMT)',
  },
  {
    initials: 'GH',
    name: 'Grace Hopper',
    role: 'Platform engineer',
    email: 'grace@acme.dev',
    timezone: 'New York (EST)',
  },
  {
    initials: 'LT',
    name: 'Linus Torvalds',
    role: 'Release manager',
    email: 'linus@acme.dev',
    timezone: 'Portland (PST)',
  },
  {
    initials: 'MH',
    name: 'Margaret Hamilton',
    role: 'Reliability',
    email: 'margaret@acme.dev',
    timezone: 'Boston (EST)',
  },
]

const memberCard = Popover.createHandle<Member>()
</script>

<template>
  <div class="popover-avatars" role="group" aria-label="Project members">
    <Popover.Trigger
      v-for="member in members"
      :key="member.email"
      :handle="memberCard"
      :payload="member"
      class="popover-avatar"
      :aria-label="member.name"
    >
      {{ member.initials }}
    </Popover.Trigger>
  </div>

  <Popover.Root v-slot="{ payload }" :handle="memberCard">
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="10">
        <Popover.Popup class="popup popover-popup">
          <Popover.Arrow class="popup-arrow" />
          <div class="popover-profile">
            <span class="popover-avatar" data-size="lg" aria-hidden="true">
              {{ payload?.initials }}
            </span>
            <div>
              <Popover.Title class="popover-title">{{ payload?.name }}</Popover.Title>
              <Popover.Description class="popover-description">
                {{ payload?.role }}
              </Popover.Description>
            </div>
          </div>
          <dl class="popover-details">
            <dt>Email</dt>
            <dd>{{ payload?.email }}</dd>
            <dt>Time zone</dt>
            <dd>{{ payload?.timezone }}</dd>
          </dl>
          <div class="popover-footer">
            <Popover.Close class="button" data-size="sm">Close</Popover.Close>
            <a
              class="button"
              data-size="sm"
              data-variant="primary"
              :href="`mailto:${payload?.email}`"
            >
              Send email
            </a>
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
