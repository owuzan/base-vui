<script setup lang="ts">
import { Separator } from 'base-vui-core'
</script>

<template>
  <nav class="separator-nav" aria-label="Main">
    <a href="#" class="separator-nav-link" @click.prevent>Home</a>
    <a href="#" class="separator-nav-link" @click.prevent>Pricing</a>
    <a href="#" class="separator-nav-link" @click.prevent>Blog</a>
    <a href="#" class="separator-nav-link" @click.prevent>Support</a>
    <Separator orientation="vertical" class="separator" />
    <a href="#" class="separator-nav-link" @click.prevent>Log in</a>
    <a href="#" class="separator-nav-link" @click.prevent>Sign up</a>
  </nav>
</template>
