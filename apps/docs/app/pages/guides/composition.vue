<script setup lang="ts">
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CompositionTriggers from '~/components/demos/composition/CompositionTriggers.vue'
import compositionTriggers from '~/components/demos/composition/CompositionTriggers.vue?highlight'
import snippets from '~/snippets/composition.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'changing-the-element', label: 'Changing the element' },
  { id: 'as-child', label: 'Your own element with as-child' },
  { id: 'composing-components', label: 'Composing several components' },
  { id: 'how-attributes-merge', label: 'How attributes merge' },
  { id: 'wrapping-parts', label: 'Wrapping parts in your components' },
  { id: 'forwarding-v-model', label: 'Forwarding v-model', depth: 3 as const },
  { id: 'template-refs', label: 'Template refs and actions' },
  { id: 'detached-triggers', label: 'Detached triggers' },
  { id: 'portals-and-transitions', label: 'Portals and transitions' },
]
</script>

<template>
  <DocPage :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceRoot}/internal/primitive`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/composition"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI composition handbook"
        aria-label="View the Base UI composition handbook"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        Every part renders a single element that you can swap for another tag, your own component,
        or the element you pass in its slot. This is how you use your design system's button as a
        trigger, stack a tooltip and a dialog on the same button, and wrap parts in components of
        your own. Base UI does the same with its <code>render</code> prop; here it is
        <code>as</code> and <code>as-child</code>.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="changing-the-element">Changing the element</DocHeading>
      <p>
        Each part has a default element that matches its role, such as a
        <code>&lt;button&gt;</code> for triggers and an <code>&lt;h3&gt;</code> for
        <code>Accordion.Header</code>. Pass <code>as</code> with a tag name to change it, or with a
        component to render that component instead. The part's attributes, listeners and slot
        content go to it, and props the part does not declare, like <code>to</code>, pass through.
      </p>
      <CodeBlock :snippet="snippets.as!" />
      <p>
        Keep the semantics of the default element in mind. A trigger rendered as a
        <code>&lt;div&gt;</code> is no longer a native button: pass
        <code>:native-button="false"</code> so the part adds the role, the tab stop and the Enter
        and Space handling itself.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="as-child">Your own element with as-child</DocHeading>
      <p>
        With <code>as-child</code>, a part renders no element of its own. It merges its attributes,
        listeners and ref onto its only child instead, so the child becomes the trigger, item or
        link. The child can be an element or a component, as long as that component renders one root
        element and lets attributes fall through to it, which is Vue's default.
      </p>
      <CodeBlock :snippet="snippets['as-child']!" />
      <CodeBlock :snippet="snippets['app-button']!" />
      <p>
        A component that sets <code>inheritAttrs: false</code> must bind <code>$attrs</code> on its
        root element itself. A component with several root nodes cannot be used: the part would have
        no element to attach its listeners and ref to, and <code>as-child</code> with more than one
        child throws in development.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="composing-components">Composing several components</DocHeading>
        <p>
          <code>as-child</code> nests, so one element can be the trigger of several components.
          Below, a tooltip trigger merges into a dialog trigger, which merges into a
          <NuxtLink to="/components/button">Button</NuxtLink>. Hover or focus the button to see the
          tooltip and press it to open the dialog. Order the parts by how tightly they belong to the
          element: the part that owns the click, here the dialog trigger, sits closest to it.
        </p>
        <CodeBlock :snippet="snippets.nested!" />
      </div>
      <ComponentExample :snippet="compositionTriggers">
        <CompositionTriggers />
      </ComponentExample>
      <div class="prose">
        <p>
          The <NuxtLink to="/guides/styling#composed-triggers">styling guide</NuxtLink> shows the
          same pattern with a menu trigger.
        </p>
      </div>
    </section>

    <section class="prose">
      <DocHeading id="how-attributes-merge">How attributes merge</DocHeading>
      <p>When a part merges onto its child with <code>as-child</code>:</p>
      <ul>
        <li><code>class</code> values are joined, the part's classes first.</li>
        <li><code>style</code> values are merged, and the child wins on the same property.</li>
        <li>
          Listeners all run: the part's own handlers, then listeners set on the part, then the
          child's.
        </li>
        <li>
          For every other attribute, such as <code>id</code> or <code>aria-label</code>, the child's
          value wins.
        </li>
        <li>The part receives the child's element as its own, and the child's ref still works.</li>
      </ul>
      <CodeBlock :snippet="snippets.merging!" />
      <p>
        Props are not merged: each part reads its own. <code>disabled</code> on
        <code>Dialog.Trigger</code> disables the dialog trigger, not the tooltip. Listeners on a
        part run after the part's own handlers, so they cannot stop them. To run first and skip the
        part's logic, merge your listeners in a component with
        <NuxtLink to="/utilities/merge-props">mergeProps</NuxtLink>. Build components that accept
        <code>as</code>, <code>as-child</code> and <code>render</code> themselves with
        <NuxtLink to="/utilities/use-render">useRender</NuxtLink>.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="wrapping-parts">Wrapping parts in your components</DocHeading>
      <p>
        Most apps wrap the parts they use in a few components of their own with the markup and
        classes filled in. Attributes and listeners that a component does not declare fall through
        to its root element, so a wrapper whose root is a part forwards everything you pass it,
        including <code>v-model</code> and change events.
      </p>
      <p>
        To get type checking for the forwarded props without declaring them at runtime, extend the
        part's props type with a <code>/* @vue-ignore */</code> comment. Vue then keeps them out of
        <code>defineProps</code>, so they reach the part as attributes, while your editor still
        checks them.
      </p>
      <CodeBlock :snippet="snippets.wrapper!" />
      <CodeBlock :snippet="snippets['wrapper-usage']!" />

      <DocHeading id="forwarding-v-model" :level="3">Forwarding v-model</DocHeading>
      <p>
        When the wrapper declares the state itself, use <code>defineModel</code> without a default
        and bind it to the part. As long as the parent passes no <code>v-model</code>, the value is
        <code>undefined</code> and the part manages its own state, so the wrapper works controlled
        and uncontrolled alike.
      </p>
      <CodeBlock :snippet="snippets['wrapper-model']!" />
      <p>
        Watch out for declared boolean props. Vue casts a missing boolean to <code>false</code>, so
        a wrapper that declares <code>open</code> and passes it on always controls the part. Give
        such props an <code>undefined</code> default.
      </p>
      <CodeBlock :snippet="snippets['boolean-props']!" />
    </section>

    <section class="prose">
      <DocHeading id="template-refs">Template refs and actions</DocHeading>
      <p>
        A template ref on a part gives you what the part exposes. Popup roots expose their actions:
        <code>close()</code>, and <code>unmount()</code> to finish a close that was held with
        <code>preventUnmountOnClose()</code>. Their types are exported as
        <code>DialogRootActions</code>, <code>PopoverRootActions</code>,
        <code>MenuRootActions</code>, <code>SelectRootActions</code> and so on. Form controls such
        as <code>Checkbox.Root</code>, <code>Switch.Root</code> and <code>Radio.Root</code> expose
        their <code>element</code> and hidden <code>input</code>; <code>Field.Root</code> and
        <code>Form</code> expose <code>validate()</code>.
      </p>
      <CodeBlock :snippet="snippets['template-ref']!" />
      <p>
        <code>Popover</code>, <code>Tooltip</code>, <code>Preview Card</code> and
        <code>Select</code> also take an <code>actions-ref</code> prop, which receives the same
        actions. It is handy when the root lives in a wrapper component and a template ref cannot
        reach it.
      </p>
      <CodeBlock :snippet="snippets['actions-ref']!" />
    </section>

    <section class="prose">
      <DocHeading id="detached-triggers">Detached triggers</DocHeading>
      <p>
        A trigger does not have to sit inside its root. Create a handle with
        <code>createHandle()</code>, pass it to the root and to any number of triggers anywhere in
        the app, and use it to open or close the popup from code. Each trigger can pass a
        <code>payload</code> that the root reads from its slot, typed by the handle.
      </p>
      <CodeBlock :snippet="snippets.handle!" />
      <p>
        Dialog, Alert Dialog, Drawer, Popover, Menu, Tooltip and Preview Card support handles. See
        the detached triggers examples of
        <NuxtLink to="/components/dialog#detached-triggers">Dialog</NuxtLink> and
        <NuxtLink to="/components/popover#detached-triggers">Popover</NuxtLink>.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="portals-and-transitions">Portals and transitions</DocHeading>
      <p>
        Popups render through their <code>Portal</code> part, which uses Vue's
        <code>&lt;Teleport&gt;</code> to move them to the end of <code>&lt;body&gt;</code> or to the
        <code>container</code> you pass. Teleporting keeps the component tree intact, so
        <code>provide</code> / <code>inject</code>, slots and listeners keep working across it. The
        <NuxtLink to="/guides/layering#portals">layering guide</NuxtLink> covers containers and
        stacking.
      </p>
      <p>
        Parts mount and unmount their popups themselves and wait for your CSS transitions before
        removing them, so they need no <code>&lt;Transition&gt;</code> wrapper. Animate them with
        <code>data-starting-style</code> and <code>data-ending-style</code>, as the
        <NuxtLink to="/guides/styling#animations">styling guide</NuxtLink> shows, and use
        <code>keep-mounted</code> when a closed popup should stay in the DOM.
      </p>
    </section>
  </DocPage>
</template>
