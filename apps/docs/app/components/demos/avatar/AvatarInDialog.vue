<script setup lang="ts">
import {
  Avatar,
  createToastManager,
  Dialog,
  Menu,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhDotsThree, PhShieldCheck, PhUserMinus, PhUsers, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

interface Member {
  id: string
  name: string
  email: string
  initials: string
  photo?: string
  admin: boolean
}

const members = ref<Member[]>([
  {
    id: 'maya',
    name: 'Maya Collins',
    email: 'maya@northwind.dev',
    initials: 'MC',
    photo: '/avatars/maya.jpg',
    admin: true,
  },
  {
    id: 'daniel',
    name: 'Daniel Reyes',
    email: 'daniel@northwind.dev',
    initials: 'DR',
    photo: '/avatars/daniel.jpg',
    admin: false,
  },
  {
    id: 'lena',
    name: 'Lena Novak',
    email: 'lena@northwind.dev',
    initials: 'LN',
    photo: '/avatars/lena.jpg',
    admin: false,
  },
  { id: 'hana', name: 'Hana Kim', email: 'hana@northwind.dev', initials: 'HK', admin: false },
])
const toastManager = createToastManager()

function remove(member: Member) {
  const index = members.value.indexOf(member)
  members.value.splice(index, 1)
  const id = toastManager.add({
    title: `${member.name} removed`,
    description: 'They lose access to every project.',
    actionProps: {
      children: 'Undo',
      onClick() {
        members.value.splice(index, 0, member)
        toastManager.close(id)
      },
    },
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
      <Dialog.Trigger class="button">
        <PhUsers :size="16" />
        Manage team
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Team members</Dialog.Title>
            <Dialog.Description class="dialog-description">
              People with access to the Northwind workspace.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <ul class="avatar-member-list">
              <li v-for="member in members" :key="member.id" class="avatar-member">
                <Avatar.Root class="avatar">
                  <Avatar.Image :src="member.photo" alt="" class="avatar-image" />
                  <Avatar.Fallback class="avatar-fallback">{{ member.initials }}</Avatar.Fallback>
                </Avatar.Root>
                <div class="avatar-directory-text">
                  <span class="avatar-name">{{ member.name }}</span>
                  <span class="avatar-email">{{ member.email }}</span>
                </div>
                <span v-if="member.admin" class="badge">Admin</span>
                <Menu.Root>
                  <Menu.Trigger
                    class="button"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    :aria-label="`Actions for ${member.name}`"
                  >
                    <PhDotsThree :size="16" weight="bold" />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner class="positioner" align="end" :side-offset="4">
                      <Menu.Popup class="popup menu-popup">
                        <Menu.Item
                          class="popup-item menu-item"
                          @click="member.admin = !member.admin"
                        >
                          <PhShieldCheck :size="16" class="menu-item-icon" />
                          {{ member.admin ? 'Remove admin role' : 'Make admin' }}
                        </Menu.Item>
                        <Menu.Item
                          class="popup-item menu-item"
                          data-variant="danger"
                          @click="remove(member)"
                        >
                          <PhUserMinus :size="16" class="menu-item-icon" />
                          Remove from team
                        </Menu.Item>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.Root>
              </li>
            </ul>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Team: <output data-testid="team-size">{{ members.length }} members</output>
    </p>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content toast-row">
              <div class="toast-text">
                <Toast.Title class="toast-title" />
                <Toast.Description class="toast-description" />
              </div>
              <Toast.Action class="button toast-action" data-size="sm" />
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
