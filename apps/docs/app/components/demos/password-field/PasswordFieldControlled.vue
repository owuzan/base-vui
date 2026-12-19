<script setup lang="ts">
import { Field, PasswordField, Switch } from 'base-vui-core'
import { PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const revealed = ref(false)
</script>

<template>
  <div class="password-field-stack">
    <Field.Root class="field">
      <Field.Label class="field-label">New password</Field.Label>
      <PasswordField.Root v-model:revealed="revealed">
        <PasswordField.Group class="input-group">
          <PasswordField.Input
            class="input-group-control password-field-input"
            autocomplete="new-password"
          />
          <PasswordField.Toggle class="input-group-action" aria-label="Show new password">
            <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
              <PhEyeSlash :size="18" />
            </PasswordField.ToggleIndicator>
            <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
              <PhEye :size="18" />
            </PasswordField.ToggleIndicator>
          </PasswordField.Toggle>
        </PasswordField.Group>
      </PasswordField.Root>
    </Field.Root>
    <Field.Root class="field">
      <Field.Label class="field-label">Confirm password</Field.Label>
      <PasswordField.Root v-model:revealed="revealed">
        <PasswordField.Group class="input-group">
          <PasswordField.Input
            class="input-group-control password-field-input"
            autocomplete="new-password"
          />
          <PasswordField.Toggle class="input-group-action" aria-label="Show confirmation">
            <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
              <PhEyeSlash :size="18" />
            </PasswordField.ToggleIndicator>
            <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
              <PhEye :size="18" />
            </PasswordField.ToggleIndicator>
          </PasswordField.Toggle>
        </PasswordField.Group>
      </PasswordField.Root>
    </Field.Root>
    <div class="password-field-switch-row">
      <span id="show-passwords-label">Show passwords</span>
      <Switch.Root v-model:checked="revealed" class="switch" aria-labelledby="show-passwords-label">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </div>
    <p class="demo-readout">
      Revealed: <output data-testid="revealed">{{ revealed }}</output>
    </p>
  </div>
</template>
