<script setup lang="ts">
import { PasswordField } from 'base-vui-core'
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <div class="field password-field">
    <PasswordField.Root :id>
      <label :for="id" class="field-label">API key</label>
      <PasswordField.Group class="input-group">
        <PasswordField.Input
          class="input-group-control password-field-input"
          autocomplete="off"
          default-value="sk_live_51Hq8vK2eZvKYlo2C"
        />
        <PasswordField.Toggle class="input-group-action" aria-label="Show API key">
          <PasswordField.ToggleIndicator class="password-field-eye">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <mask :id="`${id}-mask`">
                <rect width="24" height="24" fill="white" />
                <path
                  class="password-field-eye-slash-gap"
                  d="M4 3l17 17"
                  pathLength="1"
                  stroke="black"
                  stroke-width="5"
                  stroke-linecap="round"
                />
              </mask>
              <g :mask="`url(#${id}-mask)`" stroke-width="1.75">
                <path
                  d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="12" r="3" />
              </g>
              <path
                class="password-field-eye-slash"
                d="M4 3l17 17"
                pathLength="1"
                stroke-width="1.75"
                stroke-linecap="round"
              />
            </svg>
          </PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
  </div>
</template>
