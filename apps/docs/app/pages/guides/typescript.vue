<script setup lang="ts">
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import snippets from '~/snippets/typescript.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'importing-types', label: 'Importing types' },
  { id: 'typing-wrappers', label: 'Typing wrapper components' },
  { id: 'state', label: 'State types', depth: 3 as const },
  { id: 'generic-components', label: 'Generic components' },
  { id: 'select-and-combobox', label: 'Select and Combobox values', depth: 3 as const },
  { id: 'change-handlers', label: 'Change handlers' },
  { id: 'data-attributes', label: 'Data attribute constants' },
  { id: 'other-types', label: 'Other types' },
]
</script>

<template>
  <DocPage :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceRoot}/index.ts`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/typescript"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI TypeScript handbook"
        aria-label="View the Base UI TypeScript handbook"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        {{ site.name }} is written in TypeScript and ships its declarations. In templates checked by
        <code>vue-tsc</code> or the Vue language tools, props, events and slots of every part are
        typed with no setup. This guide covers the types you import yourself: for wrapper
        components, change handlers, generic values and tests.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="importing-types">Importing types</DocHeading>
      <p>
        Every type is exported by name from the package root, next to the components. Import them
        with <code>import type</code>, or inline with <code>type</code> in a regular import.
      </p>
      <CodeBlock :snippet="snippets.import!" />
      <p>
        The names follow one pattern, so you can usually guess them. Base UI nests the same types
        under its namespaces, as in <code>Select.Root.Props</code>; here they are flat:
        <code>SelectRootProps</code>. The component namespaces such as <code>Select</code> hold the
        parts, not the types.
      </p>
      <CodeBlock :snippet="snippets.names!" />
    </section>

    <section class="prose">
      <DocHeading id="typing-wrappers">Typing wrapper components</DocHeading>
      <p>
        A wrapper that forwards a part's props extends its props type. Mark the base type with
        <code>/* @vue-ignore */</code>: Vue then leaves those props out of the runtime declaration,
        so they fall through to the part as attributes, and the type checker still validates them
        where the wrapper is used. Declare your own props and events next to them as usual.
      </p>
      <CodeBlock :snippet="snippets.wrapper!" />
      <CodeBlock :snippet="snippets['wrapper-usage']!" />
      <p>
        Passing <code>:modal="'always'"</code> to this wrapper fails the type check, because
        <code>modal</code> is typed by <code>PopoverRootProps</code>. The
        <NuxtLink to="/guides/composition#wrapping-parts">composition guide</NuxtLink> covers
        forwarding <code>v-model</code> and the boolean props to watch out for.
      </p>

      <DocHeading id="state" :level="3">State types</DocHeading>
      <p>
        Parts pass their state to their default slot, typed by the part. Use the matching
        <code>State</code> type when you move logic that reads it into a function.
      </p>
      <CodeBlock :snippet="snippets.state!" />
    </section>

    <section class="prose">
      <DocHeading id="generic-components">Generic components</DocHeading>
      <p>
        Parts whose value can be of any type are generic components. They infer the type from what
        you bind, so the update and change events, and the slots, use your type instead of
        <code>unknown</code>. <code>RadioGroup</code>, <code>Radio.Root</code> and
        <code>Listbox.Root</code> take a <code>Value</code> type from <code>v-model</code>,
        <code>default-value</code> or <code>value</code>:
      </p>
      <CodeBlock :snippet="snippets['radio-group']!" />
      <p>
        A handler that expects another type, such as <code>(value: number) =&gt; void</code>, is
        reported as an error. The same holds for a listbox of objects:
      </p>
      <CodeBlock :snippet="snippets.listbox!" />
      <p>
        Popup roots and triggers are generic over their <code>Payload</code>. Create the handle with
        a type argument and the triggers' <code>payload</code> prop and the root's slot use it.
        Dialog, Alert Dialog, Drawer, Popover, Menu, Tooltip and Preview Card work this way.
      </p>
      <CodeBlock :snippet="snippets.handle!" />

      <DocHeading id="select-and-combobox" :level="3">Select and Combobox values</DocHeading>
      <p>
        <code>Select.Root</code> and <code>Combobox.Root</code> are not generic. Select's value is
        typed <code>unknown</code> and Combobox's <code>any</code>, because their items can be
        strings, objects or groups. Keep the type on your ref, which <code>v-model</code> accepts,
        and narrow the value in change handlers.
      </p>
      <CodeBlock :snippet="snippets.select!" />
    </section>

    <section class="prose">
      <DocHeading id="change-handlers">Change handlers</DocHeading>
      <p>
        Each change event has a details type and a reason union. Popups name them after the event,
        such as <code>PopoverOpenChangeDetails</code> and <code>PopoverOpenChangeReason</code>.
        Components with a root part also export them under Base UI's names,
        <code>&lt;Component&gt;RootChangeEventDetails</code> and
        <code>&lt;Component&gt;RootChangeEventReason</code>; single-part components use their own
        name, as in <code>RadioGroupChangeEventDetails</code>. A <code>switch</code> over
        <code>details.reason</code> is checked against the union, so a misspelled reason is an
        error.
      </p>
      <CodeBlock :snippet="snippets['change-handler']!" />
      <p>
        The <NuxtLink to="/guides/customization">customization guide</NuxtLink> explains what the
        details let you do, such as canceling the change.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="data-attributes">Data attribute constants</DocHeading>
      <p>
        Every part that sets data attributes or CSS variables has a constant listing them, such as
        <code>SelectTriggerDataAttributes</code> and <code>SelectPositionerCssVariables</code>. Base
        UI exports them as enums; here they are plain objects declared <code>as const</code>, so
        each value is a string literal type. Use them where a misspelled name would otherwise fail
        silently, like CSS-in-JS selectors:
      </p>
      <CodeBlock :snippet="snippets['data-attributes']!" />
      <p>They read well in tests too:</p>
      <CodeBlock :snippet="snippets['data-attributes-test']!" />
      <p>To type a variable that holds one of the names, take the union of the values:</p>
      <CodeBlock :snippet="snippets['attribute-type']!" />
    </section>

    <section class="prose">
      <DocHeading id="other-types">Other types</DocHeading>
      <ul>
        <li>
          Template refs and <code>actions-ref</code>: <code>DialogRootActions</code>,
          <code>PopoverRootActions</code>, <code>MenuRootActions</code>,
          <code>SelectRootActions</code>, <code>FieldRootActions</code>, <code>FormActions</code>,
          shown in the
          <NuxtLink to="/guides/composition#template-refs">composition guide</NuxtLink>.
        </li>
        <li>
          Handles: <code>DialogHandle</code>, <code>PopoverHandle</code>,
          <code>TooltipHandle</code> and the other <code>&lt;Component&gt;Handle</code> types, for
          passing a handle to your own components.
        </li>
        <li>
          Components built with <code>useRender</code>: <code>UseRenderComponentProps</code> and
          <code>UseRenderRenderProp</code>, covered in
          <NuxtLink to="/utilities/use-render#typescript">useRender</NuxtLink>.
        </li>
        <li>
          Merged events: <code>BaseUIEvent</code>, the event type with
          <code>preventBaseUIHandler()</code>, from
          <NuxtLink to="/utilities/merge-props">mergeProps</NuxtLink>.
        </li>
      </ul>
    </section>
  </DocPage>
</template>
