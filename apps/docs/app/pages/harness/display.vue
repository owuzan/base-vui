<script setup lang="ts">
import { definePageMeta } from '#imports'
import {
  Accordion,
  Avatar,
  Collapsible,
  CSPProvider,
  DirectionProvider,
  Meter,
  Progress,
  ScrollArea,
  Separator,
  Tabs,
  Toolbar,
} from '@owuzan/vue-base'

definePageMeta({ layout: 'harness' })

const image =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>',
  )
</script>

<template>
  <div>
    <h1>Display</h1>

    <section>
      <h2>Accordion</h2>
      <Accordion.Root :default-value="['one']">
        <Accordion.Item v-for="item in ['one', 'two']" :key="item" :value="item">
          <Accordion.Header
            ><Accordion.Trigger>Section {{ item }}</Accordion.Trigger></Accordion.Header
          >
          <Accordion.Panel>Panel {{ item }}</Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>
    </section>

    <section>
      <h2>Collapsible</h2>
      <Collapsible.Root>
        <Collapsible.Trigger>Toggle details</Collapsible.Trigger>
        <Collapsible.Panel>Collapsible details</Collapsible.Panel>
      </Collapsible.Root>
    </section>

    <section>
      <h2>Tabs</h2>
      <Tabs.Root default-value="overview">
        <Tabs.List>
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="usage">Usage</Tabs.Tab>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Panel value="overview">Overview panel</Tabs.Panel>
        <Tabs.Panel value="usage">Usage panel</Tabs.Panel>
      </Tabs.Root>
    </section>

    <section>
      <h2>Avatar</h2>
      <Avatar.Root>
        <Avatar.Image :src="image" alt="Square" />
        <Avatar.Fallback>AB</Avatar.Fallback>
      </Avatar.Root>
    </section>

    <section>
      <h2>Meter and progress</h2>
      <Meter.Root :value="60">
        <Meter.Label>Storage</Meter.Label>
        <Meter.Value />
        <Meter.Track><Meter.Indicator /></Meter.Track>
      </Meter.Root>
      <Progress.Root :value="30">
        <Progress.Label>Upload</Progress.Label>
        <Progress.Value />
        <Progress.Track><Progress.Indicator /></Progress.Track>
      </Progress.Root>
    </section>

    <section>
      <h2>Scroll area</h2>
      <ScrollArea.Root style="height: 80px; width: 200px">
        <ScrollArea.Viewport style="height: 100%">
          <ScrollArea.Content>
            <p v-for="i in 12" :key="i">Line {{ i }}</p>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar><ScrollArea.Thumb /></ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </section>

    <section>
      <h2>Separator and toolbar</h2>
      <Toolbar.Root aria-label="Formatting">
        <Toolbar.Button>Bold</Toolbar.Button>
        <Toolbar.Separator />
        <Toolbar.Link href="#help">Help</Toolbar.Link>
      </Toolbar.Root>
      <Separator />
    </section>

    <section>
      <h2>Providers</h2>
      <CSPProvider nonce="test-nonce">
        <DirectionProvider direction="rtl">
          <div dir="rtl">RTL content</div>
        </DirectionProvider>
      </CSPProvider>
    </section>
  </div>
</template>
