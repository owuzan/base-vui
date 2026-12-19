<script setup lang="ts">
import { Accordion } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
</script>

<template>
  <Accordion.Root :default-value="['members']" class="accordion">
    <Accordion.Item value="members" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          Members
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">
          Invite people by email and choose whether they can deploy or only view logs.
        </div>
      </Accordion.Panel>
    </Accordion.Item>
    <Accordion.Item value="api-tokens" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          API tokens
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">
          Create tokens for CI with an expiry date and a scope limited to one project.
        </div>
      </Accordion.Panel>
    </Accordion.Item>
    <Accordion.Item value="sso" disabled class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          <span class="accordion-trigger-label">
            Single sign-on
            <span class="badge">Enterprise</span>
          </span>
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">Connect an identity provider over SAML or OIDC.</div>
      </Accordion.Panel>
    </Accordion.Item>
  </Accordion.Root>
</template>
