<script setup lang="ts">
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import { ScrollArea } from 'base-vui-core'
import AnimationKeyframes from '~/components/demos/animation/AnimationKeyframes.vue'
import animationKeyframes from '~/components/demos/animation/AnimationKeyframes.vue?highlight'
import AnimationWebAnimations from '~/components/demos/animation/AnimationWebAnimations.vue'
import animationWebAnimations from '~/components/demos/animation/AnimationWebAnimations.vue?highlight'
import snippets from '~/snippets/animation.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'css-transitions', label: 'CSS transitions' },
  { id: 'css-animations', label: 'CSS animations' },
  { id: 'exit-animations', label: 'How exits are detected' },
  { id: 'keep-mounted', label: 'Keeping content mounted' },
  { id: 'panel-size', label: 'Animating panel size' },
  { id: 'javascript', label: 'JavaScript animations' },
  { id: 'open-change-complete', label: 'After the animation', depth: 3 as const },
  { id: 'web-animations', label: 'Web Animations API', depth: 3 as const },
  { id: 'manual-unmount', label: 'Ending the exit yourself', depth: 3 as const },
  { id: 'vue-transition', label: "Vue's Transition component" },
  { id: 'reduced-motion', label: 'Reduced motion' },
]

const keepMounted = [
  {
    where: 'Portal',
    components:
      'Dialog, Alert Dialog, Drawer, Popover, Menu, Context Menu, Select, Combobox, Autocomplete, Tooltip, Preview Card, Navigation Menu',
    effect: 'The closed popup stays in the DOM with the hidden attribute.',
  },
  {
    where: 'Panel',
    components: 'Accordion (also on Root), Collapsible, Tabs; Content in Navigation Menu',
    effect:
      'The closed panel stays in the DOM, hidden. Accordion and Collapsible also take hidden-until-found, so find in page can open them.',
  },
  {
    where: 'Indicator',
    components:
      'Checkbox, Radio, Select and Combobox items, Listbox items, Menu checkbox and radio items',
    effect: 'The indicator stays rendered while unchecked, so it can animate both ways.',
  },
  {
    where: 'Other parts',
    components: 'Combobox.Clear, Avatar.Image, ScrollArea.Scrollbar',
    effect:
      'The clear button stays while empty, the image stays while loading, the scrollbar stays without overflow.',
  },
]
</script>

<template>
  <DocPage :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceRoot}/internal/transition`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/animation"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI documentation"
        aria-label="View the Base UI documentation"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        Popups, panels, backdrops, indicators and errors in {{ site.name }} mount and unmount
        themselves, so they can also animate themselves. Each one marks the frames around a change
        with data attributes and waits for its exit animation before it leaves the DOM. That works
        with CSS transitions, CSS keyframes and JavaScript, with no wrapper component.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="css-transitions">CSS transitions</DocHeading>
      <p>
        When a part opens, it renders its first frame with <code>data-starting-style</code> and
        removes it on the next frame, so a transition runs from those styles to the normal ones.
        When it closes, it gets <code>data-ending-style</code> and stays mounted until the
        transition to those styles has finished. Give both attributes the hidden state:
      </p>
      <CodeBlock :snippet="snippets.transitions!" />
      <p>
        Prefer transitions for anything that can be interrupted. Close a popover halfway through
        opening it and the transition turns around from where it is, instead of jumping to the start
        of an exit animation.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="css-animations">CSS animations</DocHeading>
        <p>
          Popups also carry <code>data-open</code> and <code>data-closed</code>. Run an entry
          keyframe animation on the first and an exit animation on the second. The exit needs
          <code>forwards</code> so its last frame holds until the popup is removed.
        </p>
        <CodeBlock :snippet="snippets.keyframes!" />
      </div>
      <ComponentExample :snippet="animationKeyframes">
        <AnimationKeyframes />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="exit-animations">How exits are detected</DocHeading>
      <p>
        On close, the part waits one frame for the ending styles to apply, then reads
        <code>element.getAnimations()</code> and waits for every running transition and animation to
        finish. If one restarts while it waits, it waits again. A part with nothing running is
        removed right away, so no duration ever needs to be configured.
      </p>
      <p>
        Only animations on the part's own element count. A transition on a child, such as an icon
        inside the popup, is cut off when the part unmounts; put the exit on the part itself, or
        make the child's animation no longer than the part's.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="keep-mounted">Keeping content mounted</DocHeading>
        <p>
          By default a closed part leaves the DOM. With <code>keep-mounted</code> it stays, hidden
          with the <code>hidden</code> attribute, and keeps its state: a half-filled form in a
          popover, the scroll position of a tab panel, or text that find in page should reach.
        </p>
        <CodeBlock :snippet="snippets['keep-mounted']!" />
      </div>
      <ScrollArea.Root class="scroll-area props-table animation-table">
        <ScrollArea.Viewport class="scroll-area-viewport">
          <table>
            <caption class="sr-only">
              Parts that accept keep-mounted
            </caption>
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Components</th>
                <th scope="col">While closed</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in keepMounted" :key="row.where">
                <td>{{ row.where }}</td>
                <td>{{ row.components }}</td>
                <td>{{ row.effect }}</td>
              </tr>
            </tbody>
          </table>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
          <ScrollArea.Thumb class="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
      <div class="prose">
        <p>
          The <code>hidden</code> attribute loses to any <code>display</code> you set on the part.
          If your popup or panel class sets one, hide it again explicitly:
        </p>
        <CodeBlock :snippet="snippets.hidden!" />
      </div>
    </section>

    <section class="prose">
      <DocHeading id="panel-size">Animating panel size</DocHeading>
      <p>
        <code>height: auto</code> cannot be transitioned, so panels measure themselves. Accordion
        and Collapsible panels set <code>--accordion-panel-height</code> /
        <code>--collapsible-panel-height</code> and the matching <code>-width</code> variables to
        their size in pixels while they open or close, and to <code>auto</code> once they settle, so
        content that grows later is never clipped. Transition <code>height</code> to
        <code>0</code> under the starting and ending styles:
      </p>
      <CodeBlock :snippet="snippets['panel-size']!" />
      <p>
        The <NuxtLink to="/guides/styling#height-transition">Styling guide</NuxtLink> has a live
        example. Other sizes are exposed the same way, such as <code>--popup-height</code> on the
        Navigation Menu popup and <code>--drawer-height</code> on a drawer popup.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="javascript">JavaScript animations</DocHeading>
        <DocHeading id="open-change-complete" :level="3">After the animation</DocHeading>
        <p>
          <code>openChange</code> fires as soon as a popup starts to open or close.
          <code>openChangeComplete</code> fires once its animation has finished, with the new open
          state: the right moment to reset a form, stop a video or measure the popup. It is
          available on Dialog, Alert Dialog, Drawer, Popover, Menu, Context Menu, Select, Combobox,
          Autocomplete, Navigation Menu, Preview Card and Tooltip.
        </p>
        <CodeBlock :snippet="snippets['open-change-complete']!" />
        <DocHeading id="web-animations" :level="3">Web Animations API</DocHeading>
        <p>
          Animations started with <code>element.animate()</code> show up in
          <code>getAnimations()</code> like CSS ones, so the exit is waited for in the same way.
          Animation libraries built on the Web Animations API work the same. Keep the popup in the
          DOM with <code>keep-mounted</code> so you have an element to animate before it opens, and
          start the animation when the open state changes. The readout updates only after the
          animation ends.
        </p>
      </div>
      <ComponentExample :snippet="animationWebAnimations">
        <AnimationWebAnimations />
      </ComponentExample>
      <div class="prose">
        <DocHeading id="manual-unmount" :level="3">Ending the exit yourself</DocHeading>
        <p>
          When the exit is driven by something <code>getAnimations()</code> cannot see, such as a
          library that animates with <code>requestAnimationFrame</code>, hold the popup open in its
          closing phase. Call <code>preventUnmountOnClose()</code> on the details of
          <code>openChange</code>, then <code>unmount()</code> on the Root's template ref when you
          are done. That ends the exit and fires <code>openChangeComplete</code>. Dialog, Alert
          Dialog, Drawer, Popover, Menu, Context Menu, Select, Combobox, Autocomplete, Preview Card
          and Tooltip support it; Navigation Menu accepts it only inside <code>valueChange</code>.
        </p>
        <CodeBlock :snippet="snippets['manual-unmount']!" />
      </div>
    </section>

    <section class="prose">
      <DocHeading id="vue-transition">Vue's Transition component</DocHeading>
      <p>
        Wrapping a part in <code>&lt;Transition&gt;</code> does nothing: the part stays mounted as a
        component and adds or removes its own element, so Vue never sees an element enter or leave
        and applies no <code>v-enter-*</code> or <code>v-leave-*</code> classes. Animate parts with
        the data attributes above instead.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="reduced-motion">Reduced motion</DocHeading>
      <p>
        Some people get dizzy or distracted by motion and ask their system to reduce it. Turn large
        movements off under <code>prefers-reduced-motion</code>, or swap them for a short fade. With
        no animation left, parts open and close instantly, and <code>openChangeComplete</code> still
        fires. In JavaScript, check
        <code>matchMedia('(prefers-reduced-motion: reduce)')</code> before you animate, as the
        example above does.
      </p>
      <CodeBlock :snippet="snippets['reduced-motion']!" />
    </section>
  </DocPage>
</template>
