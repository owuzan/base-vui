<script setup lang="ts">
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CustomizationCancel from '~/components/demos/customization/CustomizationCancel.vue'
import customizationCancel from '~/components/demos/customization/CustomizationCancel.vue?highlight'
import CustomizationControlled from '~/components/demos/customization/CustomizationControlled.vue'
import customizationControlled from '~/components/demos/customization/CustomizationControlled.vue?highlight'
import CustomizationPropagation from '~/components/demos/customization/CustomizationPropagation.vue'
import customizationPropagation from '~/components/demos/customization/CustomizationPropagation.vue?highlight'
import snippets from '~/snippets/customization.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'change-events', label: 'Change events' },
  { id: 'reasons', label: 'Reasons', depth: 3 as const },
  { id: 'canceling-a-change', label: 'Canceling a change' },
  { id: 'allowing-propagation', label: 'Allowing propagation' },
  { id: 'stopping-events', label: 'Stopping an event first' },
  { id: 'controlled-state', label: 'Controlled and uncontrolled state' },
]
</script>

<template>
  <DocPage :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceRoot}/utils/changeEventDetails.ts`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/customization"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI customization handbook"
        aria-label="View the Base UI customization handbook"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        Components decide on their own when to open, close, select or toggle, and they tell you
        about it before it happens. Every change event says why the change is happening and lets you
        cancel it, so you can adjust the built-in behavior without rebuilding it. When you need full
        control, hold the state yourself with <code>v-model</code>.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="change-events">Change events</DocHeading>
      <p>
        Base UI's <code>onOpenChange</code>, <code>onValueChange</code> and similar callbacks are
        events here: <code>@open-change</code>, <code>@value-change</code>,
        <code>@checked-change</code> and so on. Each one receives the new value and a details
        object, and fires before the component applies the change and before <code>v-model</code> is
        updated.
      </p>
      <CodeBlock :snippet="snippets.events!" />
      <p>Every details object has the same shape:</p>
      <CodeBlock :snippet="snippets.details!" />
      <p>
        Some components add fields. The open change details of popups also have
        <code>preventUnmountOnClose()</code>, which keeps a closing popup in the DOM until you call
        the root's <code>unmount()</code> action; see
        <NuxtLink to="/guides/composition#template-refs">template refs and actions</NuxtLink>.
      </p>

      <DocHeading id="reasons" :level="3">Reasons</DocHeading>
      <p>
        <code>reason</code> is a string union per event, with the same values as Base UI. The
        popover's open change, for example, can have these reasons:
      </p>
      <CodeBlock :snippet="snippets.reasons!" />
      <p>
        Each component's API reference lists the events it emits, and the union types are exported
        under names like <code>PopoverOpenChangeReason</code> and
        <code>SelectValueChangeReason</code>; the
        <NuxtLink to="/guides/typescript#change-handlers">TypeScript guide</NuxtLink> shows how to
        use them. Changes made from code, such as through a handle or a root action, have the reason
        <code>'imperative-action'</code>.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="canceling-a-change">Canceling a change</DocHeading>
        <p>
          Call <code>details.cancel()</code> in the handler and the component keeps its current
          state: the popup stays open, the value stays selected, and <code>v-model</code> is not
          updated. Check the reason to cancel only the changes you want to block.
        </p>
        <p>
          The popover below stays open while its text area has unsent text. A press outside closes
          it with <code>'outside-press'</code>, and moving focus to another element with
          <code>'focus-out'</code>, so both are canceled. Escape, the trigger and the buttons still
          close it.
        </p>
        <CodeBlock :snippet="snippets.cancel!" />
      </div>
      <ComponentExample :snippet="customizationCancel">
        <CustomizationCancel />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="allowing-propagation">Allowing propagation</DocHeading>
        <p>
          Escape closes only the topmost popup, one layer at a time, as the
          <NuxtLink to="/guides/layering#popups-in-dialogs">layering guide</NuxtLink> explains. Some
          parts also use a key for something of their own and stop it from reaching the elements
          around them. Pressing Escape in a Combobox whose popup is closed clears its value, and the
          key stops there, so a dialog around it stays open.
        </p>
        <p>
          Call <code>details.allowPropagation()</code> in the change handler to let the event
          continue to parent elements. In the dialog below, turn on the switch and a single Escape
          in the field clears it and closes the dialog. Listbox handles typeahead keys the same way.
        </p>
        <CodeBlock :snippet="snippets.propagation!" />
      </div>
      <ComponentExample :snippet="customizationPropagation">
        <CustomizationPropagation />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="stopping-events">Stopping an event first</DocHeading>
      <p>
        Sometimes a key or a press inside a component should do something else entirely. Parts that
        handle a key skip events whose default is already prevented, so a listener on an element
        inside them can claim the key first. Here Escape cancels a rename instead of closing the
        dialog:
      </p>
      <CodeBlock :snippet="snippets['prevent-escape']!" />
      <p>
        A listener set on a part itself runs after the part's own handler. To run first, render the
        part with <code>as</code> and a component that merges its listener to the right with
        <NuxtLink to="/utilities/merge-props#preventing-base-ui-handlers">mergeProps</NuxtLink>.
        Calling <code>event.preventBaseUIHandler()</code> there skips the part's handler. Base UI
        does the same with React event handlers.
      </p>
      <CodeBlock :snippet="snippets['prevent-handler']!" />
      <p>
        When the event leads to a change event, canceling the change with its reason is usually
        simpler and states the intent more clearly.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="controlled-state">Controlled and uncontrolled state</DocHeading>
        <p>
          Components are uncontrolled by default: they hold their own state, starting from a
          <code>default-*</code> prop such as <code>default-value</code>,
          <code>default-open</code> or <code>default-checked</code>.
        </p>
        <CodeBlock :snippet="snippets.uncontrolled!" />
        <p>
          Bind a ref with <code>v-model</code> to control a component. The ref is the single source
          of truth: the component updates it on every change, and you can set it from anywhere, for
          example to open a dialog without a trigger or to read the value outside the root. The main
          value uses <code>v-model</code>; the others are named: <code>v-model:open</code> for
          popups and collapsibles, <code>v-model:checked</code> for Checkbox and Switch,
          <code>v-model:pressed</code> for Toggle and <code>v-model:input-value</code> for the text
          of a Combobox.
        </p>
        <CodeBlock :snippet="snippets.controlled!" />
        <p>
          A prop left <code>undefined</code> counts as not passed, so a component switches to
          uncontrolled when the bound ref is <code>undefined</code>. <code>v-model</code> is the
          short form of a prop and an <code>update:*</code> event; write them out when you need to
          transform the value on its way back.
        </p>
        <CodeBlock :snippet="snippets['controlled-split']!" />
      </div>
      <ComponentExample :snippet="customizationControlled">
        <CustomizationControlled />
      </ComponentExample>
    </section>
  </DocPage>
</template>
