<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import SliderField from '~/components/demos/slider/SliderField.vue'
import sliderField from '~/components/demos/slider/SliderField.vue?highlight'
import SliderHero from '~/components/demos/slider/SliderHero.vue'
import sliderHero from '~/components/demos/slider/SliderHero.vue?highlight'
import SliderInPopover from '~/components/demos/slider/SliderInPopover.vue'
import sliderInPopover from '~/components/demos/slider/SliderInPopover.vue?highlight'
import SliderRange from '~/components/demos/slider/SliderRange.vue'
import sliderRange from '~/components/demos/slider/SliderRange.vue?highlight'
import SliderSteps from '~/components/demos/slider/SliderSteps.vue'
import sliderSteps from '~/components/demos/slider/SliderSteps.vue?highlight'
import SliderVertical from '~/components/demos/slider/SliderVertical.vue'
import sliderVertical from '~/components/demos/slider/SliderVertical.vue?highlight'
import snippets from '~/snippets/slider.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import sliderApi from 'virtual:component-api/slider'

const description = 'Pick a number or a range of numbers by dragging a thumb along a track.'

useHead({ title: 'Slider', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'range', label: 'Range slider', depth: 3 as const },
  { id: 'steps', label: 'Steps and marks', depth: 3 as const },
  { id: 'vertical', label: 'Vertical', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'popover', label: 'Inside a popover', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Slider" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/slider`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/slider`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI documentation"
        aria-label="View the Base UI documentation"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section>
      <ComponentExample :snippet="sliderHero">
        <SliderHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Slider ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need. Each thumb renders a visually hidden
        <code>&lt;input type="range"&gt;</code> that takes focus, handles the arrow, Page and
        Home/End keys and submits the value with a form. A number in <code>v-model</code> renders
        one thumb; an array renders a range with one thumb per entry.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Every thumb needs an accessible name. <code>Slider.Label</code> names a single thumb;
        without a visible label, put <code>aria-label</code> on the thumb, and give each thumb of a
        range its own name with <code>aria-label</code> or <code>get-aria-label</code>.
      </p>
      <CodeBlock :snippet="snippets.labeling!" />
      <p>
        Parts render no styles. The track positions the indicator and thumbs with inline styles, so
        you only size and color them. Target the state with data attributes such as
        <code>data-orientation</code>, <code>data-dragging</code>, <code>data-disabled</code> and,
        inside a <code>Field</code>, <code>data-invalid</code>. Focus lands on the input inside the
        thumb, so style the focus ring with <code>:has(:focus-visible)</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="range" title="Range slider" :snippet="sliderRange">
        <template #caption>
          An array in <code class="inline-code">v-model</code> gives one thumb per value, kept apart
          by <code class="inline-code">min-steps-between-values</code>. The model updates while you
          drag; <code class="inline-code">@value-committed</code> fires once on release, which is
          the moment to run a search.
        </template>
        <SliderRange />
      </ComponentExample>

      <ComponentExample id="steps" title="Steps and marks" :snippet="sliderSteps">
        <template #caption>
          <code class="inline-code">step</code> snaps the value to fixed increments. The
          <code class="inline-code">Slider.Value</code> slot and
          <code class="inline-code">get-aria-value-text</code> turn the numbers into names, and
          <code class="inline-code">thumb-alignment="edge"</code> keeps the thumb inside the track
          so the marks line up with it.
        </template>
        <SliderSteps />
      </ComponentExample>

      <ComponentExample id="vertical" title="Vertical" :snippet="sliderVertical">
        <template #caption>
          <code class="inline-code">orientation="vertical"</code> runs the slider bottom to top; the
          up and down arrow keys change the value. <code class="inline-code">format</code> takes
          <code class="inline-code">Intl.NumberFormat</code> options, here a signed decibel unit.
        </template>
        <SliderVertical />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="sliderField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the slider gets its label, description
          and validation state, and submits under the field's <code class="inline-code">name</code>.
          Save the default budget to see the error.
        </template>
        <SliderField />
      </ComponentExample>

      <ComponentExample id="popover" title="Inside a popover" :snippet="sliderInPopover">
        <template #caption>
          Dragging a thumb past the edge of the popup does not count as an outside press, so the
          popover stays open. Arrow keys stay with the slider; Escape closes the popover and returns
          focus to its trigger.
        </template>
        <SliderInPopover />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Slider" :parts="sliderApi" />
    </section>
  </DocPage>
</template>
