<script setup lang="ts">
import { Tooltip } from 'base-vui-core'

interface Member {
  id: string
  name: string
  role: string
  initials: string
  color: string
}

const members: Member[] = [
  { id: 'ada', name: 'Ada Lovelace', role: 'Owner', initials: 'AL', color: 'blue' },
  { id: 'grace', name: 'Grace Hopper', role: 'Maintainer', initials: 'GH', color: 'green' },
  { id: 'alan', name: 'Alan Turing', role: 'Reviewer', initials: 'AT', color: 'amber' },
  {
    id: 'katherine',
    name: 'Katherine Johnson',
    role: 'Contributor',
    initials: 'KJ',
    color: 'rose',
  },
]
const memberTooltip = Tooltip.createHandle<Member>()
</script>

<template>
  <div class="tooltip-team">
    <div class="tooltip-avatars" role="group" aria-label="Project members">
      <Tooltip.Trigger
        v-for="member in members"
        :id="`member-${member.id}`"
        :key="member.id"
        :handle="memberTooltip"
        :payload="member"
        :delay="300"
        class="tooltip-avatar"
        :data-color="member.color"
        :aria-label="member.name"
      >
        {{ member.initials }}
      </Tooltip.Trigger>
    </div>
    <button class="button" data-size="sm" @click="memberTooltip.open('member-ada')">
      Who owns this?
    </button>
  </div>

  <Tooltip.Root v-slot="{ payload }" :handle="memberTooltip">
    <Tooltip.Portal>
      <Tooltip.Positioner class="positioner tooltip-positioner" :side-offset="10">
        <Tooltip.Popup class="tooltip-popup tooltip-card">
          <Tooltip.Arrow class="tooltip-arrow" />
          <Tooltip.Viewport class="tooltip-viewport">
            <div v-if="payload" class="tooltip-member">
              <span>{{ (payload as Member).name }}</span>
              <span class="tooltip-member-role">{{ (payload as Member).role }}</span>
            </div>
          </Tooltip.Viewport>
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
</template>
