<script setup lang="ts">
import { Accordion } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'

const faqs = [
  {
    question: 'How long does shipping take?',
    answer:
      'Orders ship within two business days. Standard delivery takes three to five days after that.',
  },
  {
    question: 'What is your return policy?',
    answer:
      'Return unused items within 30 days for a full refund. Opened electronics carry a 15% restocking fee.',
  },
  {
    question: 'Do you ship internationally?',
    answer: 'We ship to 40 countries. Duties and taxes are calculated at checkout.',
  },
  {
    question: 'How can I track my order?',
    answer: 'The confirmation email has a tracking link that updates as the parcel moves.',
  },
]
</script>

<template>
  <Accordion.Root hidden-until-found class="accordion">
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
