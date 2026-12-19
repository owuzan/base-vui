<script setup lang="ts">
import { Accordion } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'

const faqs = [
  {
    question: 'What is base-vui?',
    answer:
      'A headless Vue 3 port of Base UI. Every component keeps the same parts, data attributes and CSS variables, with no styles attached.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Install the package, import a component namespace and style its parts with your own classes.',
  },
  {
    question: 'Can I use it for my project?',
    answer: 'Yes. It is MIT licensed and free for personal and commercial projects.',
  },
]
</script>

<template>
  <Accordion.Root class="accordion">
    <Accordion.Item v-for="faq in faqs" :key="faq.question" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          {{ faq.question }}
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">{{ faq.answer }}</div>
      </Accordion.Panel>
    </Accordion.Item>
  </Accordion.Root>
</template>
