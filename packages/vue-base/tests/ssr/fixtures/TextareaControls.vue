<script setup lang="ts">
import { Field, Input } from 'base-vui-core'
</script>

<template>
  <Input as="textarea" default-value="Draft" aria-label="Notes" />
  <Field.Root>
    <Field.Label>Bio</Field.Label>
    <Field.Control as="textarea" />
  </Field.Root>
</template>
