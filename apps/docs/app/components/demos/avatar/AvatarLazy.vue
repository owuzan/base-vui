<script setup lang="ts">
import { Avatar, ScrollArea } from 'base-vui-core'

const people = [
  { name: 'Maya Collins', role: 'Engineering lead', initials: 'MC', photo: '/avatars/maya.jpg' },
  { name: 'Aiden Brooks', role: 'Product designer', initials: 'AB', photo: undefined },
  { name: 'Daniel Reyes', role: 'Backend engineer', initials: 'DR', photo: '/avatars/daniel.jpg' },
  { name: 'Hana Kim', role: 'Data analyst', initials: 'HK', photo: undefined },
  { name: 'Sofia Marin', role: 'Product manager', initials: 'SM', photo: '/avatars/sofia.jpg' },
  { name: 'Omar Haddad', role: 'Site reliability', initials: 'OH', photo: undefined },
  { name: 'Kai Tanaka', role: 'Frontend engineer', initials: 'KT', photo: '/avatars/kai.jpg' },
  { name: 'Priya Shah', role: 'Customer success', initials: 'PS', photo: undefined },
  { name: 'Marco Silva', role: 'Solutions architect', initials: 'MS', photo: '/avatars/marco.jpg' },
  { name: 'Elif Demir', role: 'Security engineer', initials: 'ED', photo: undefined },
  { name: 'Lena Novak', role: 'Brand designer', initials: 'LN', photo: '/avatars/lena.jpg' },
  { name: 'Tomás Ruiz', role: 'Technical writer', initials: 'TR', photo: undefined },
]
</script>

<template>
  <ScrollArea.Root class="scroll-area avatar-directory">
    <ScrollArea.Viewport class="scroll-area-viewport" aria-label="Team directory">
      <ul class="avatar-directory-list">
        <li v-for="person in people" :key="person.name" class="avatar-directory-row">
          <Avatar.Root class="avatar">
            <Avatar.Image
              v-if="person.photo"
              :src="person.photo"
              alt=""
              keep-mounted
              loading="lazy"
              width="40"
              height="40"
              class="avatar-image"
            />
            <Avatar.Fallback class="avatar-fallback">{{ person.initials }}</Avatar.Fallback>
          </Avatar.Root>
          <div class="avatar-directory-text">
            <span class="avatar-name">{{ person.name }}</span>
            <span class="avatar-email">{{ person.role }}</span>
          </div>
        </li>
      </ul>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
  </ScrollArea.Root>
</template>
