<script setup lang="ts">
import { PasswordField } from 'base-vui-core'
import { PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <div class="field password-field">
    <PasswordField.Root :id>
      <label :for="id" class="field-label">Password</label>
      <PasswordField.Group class="input-group">
        <PasswordField.Input
          class="input-group-control password-field-input"
          placeholder="Enter your password"
        />
        <PasswordField.Toggle class="input-group-action" aria-label="Show password">
          <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
            <PhEyeSlash :size="18" />
          </PasswordField.ToggleIndicator>
          <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
            <PhEye :size="18" />
          </PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
  </div>
</template>
