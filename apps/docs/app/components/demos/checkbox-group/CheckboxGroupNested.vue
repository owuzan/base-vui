<script setup lang="ts">
import { Checkbox, CheckboxGroup } from 'base-vui'
import { PhCheck, PhMinus } from '@phosphor-icons/vue'
import { computed, ref, useId } from 'vue'

const permissions = [
  { value: 'view-dashboard', label: 'View dashboard' },
  { value: 'access-reports', label: 'Access reports' },
]
const userPermissions = [
  { value: 'create-user', label: 'Create users' },
  { value: 'edit-user', label: 'Edit users' },
  { value: 'delete-user', label: 'Delete users' },
  { value: 'assign-roles', label: 'Assign roles' },
]
const allMain = ['view-dashboard', 'manage-users', 'access-reports']
const allUsers = userPermissions.map((permission) => permission.value)

const main = ref<string[]>(['view-dashboard'])
const users = ref<string[]>(['edit-user'])
const usersPartial = computed(() => users.value.length > 0 && users.value.length < allUsers.length)

function onMainChange(value: string[]) {
  if (value.includes('manage-users')) users.value = allUsers
  else if (users.value.length === allUsers.length) users.value = []
  main.value = value
}

function onUsersChange(value: string[]) {
  const others = main.value.filter((v) => v !== 'manage-users')
  main.value = value.length === allUsers.length ? [...others, 'manage-users'] : others
  users.value = value
}

const rootId = useId()
const usersId = useId()
</script>

<template>
  <CheckboxGroup
    :model-value="main"
    :all-values="allMain"
    :aria-labelledby="rootId"
    class="checkbox-group checkbox-group-tree"
    @update:model-value="onMainChange"
  >
    <label :id="rootId" class="checkbox-group-item checkbox-group-parent">
      <Checkbox.Root parent :indeterminate="usersPartial" class="checkbox-group-checkbox">
        <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-group-indicator">
          <PhMinus v-if="indeterminate" :size="12" weight="bold" />
          <PhCheck v-else :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      User permissions
    </label>
    <label v-for="permission in permissions" :key="permission.value" class="checkbox-group-item">
      <Checkbox.Root :value="permission.value" class="checkbox-group-checkbox">
        <Checkbox.Indicator class="checkbox-group-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      {{ permission.label }}
    </label>
    <CheckboxGroup
      :model-value="users"
      :all-values="allUsers"
      :aria-labelledby="usersId"
      class="checkbox-group checkbox-group-tree"
      @update:model-value="onUsersChange"
    >
      <label :id="usersId" class="checkbox-group-item checkbox-group-parent">
        <Checkbox.Root parent class="checkbox-group-checkbox">
          <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-group-indicator">
            <PhMinus v-if="indeterminate" :size="12" weight="bold" />
            <PhCheck v-else :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        Manage users
      </label>
      <label
        v-for="permission in userPermissions"
        :key="permission.value"
        class="checkbox-group-item"
      >
        <Checkbox.Root :value="permission.value" class="checkbox-group-checkbox">
          <Checkbox.Indicator class="checkbox-group-indicator">
            <PhCheck :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        {{ permission.label }}
      </label>
    </CheckboxGroup>
  </CheckboxGroup>
</template>
