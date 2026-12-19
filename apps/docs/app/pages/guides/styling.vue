<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import StylingComposition from '~/components/demos/styling/StylingComposition.vue'
import stylingComposition from '~/components/demos/styling/StylingComposition.vue?highlight'
import StylingCssVariables from '~/components/demos/styling/StylingCssVariables.vue'
import stylingCssVariables from '~/components/demos/styling/StylingCssVariables.vue?highlight'
import StylingDataAttributes from '~/components/demos/styling/StylingDataAttributes.vue'
import stylingDataAttributes from '~/components/demos/styling/StylingDataAttributes.vue?highlight'
import StylingKeyframes from '~/components/demos/styling/StylingKeyframes.vue'
import stylingKeyframes from '~/components/demos/styling/StylingKeyframes.vue?highlight'
import StylingTransitions from '~/components/demos/styling/StylingTransitions.vue'
import stylingTransitions from '~/components/demos/styling/StylingTransitions.vue?highlight'
import snippets from '~/snippets/styling.md?highlight'
import { site } from '~/site'

const description =
  'Style unstyled parts with classes, the data attributes and CSS variables they expose, and the element you render.'

useHead({ title: 'Styling', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'classes', label: 'Classes' },
  { id: 'data-attributes', label: 'Data attributes' },
  { id: 'plan-cards', label: 'Cards from radio state', depth: 3 as const },
  { id: 'css-variables', label: 'CSS variables' },
  { id: 'popup-size', label: 'Popup sized to its trigger', depth: 3 as const },
  { id: 'animations', label: 'Animations' },
  { id: 'height-transition', label: 'Animating height', depth: 3 as const },
  { id: 'keyframes', label: 'Keyframe animations', depth: 3 as const },
  { id: 'rendered-element', label: 'Changing the element' },
  { id: 'composed-triggers', label: 'One button, two triggers', depth: 3 as const },
  { id: 'scoped-styles', label: 'Scoped styles and CSS modules' },
  { id: 'tailwind', label: 'Tailwind CSS' },
]
</script>

<template>
  <DocPage title="Styling" :description="description" :toc="toc" class="styling-guide">
    <template #links>
      <a
        :href="`${site.github}/tree/main/apps/docs/app/assets/css`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View this site's stylesheets on GitHub"
        aria-label="View this site's stylesheets on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/styling"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI styling handbook"
        aria-label="View the Base UI styling handbook"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        {{ site.name }} ships no CSS. Every part renders one element, and that element carries
        everything you need to style it: the class you give it, data attributes for its current
        state and, on parts that measure something, CSS variables. The names match Base UI, so its
        styling guides and examples work unchanged. Plain CSS, scoped styles, CSS modules and
        Tailwind all work the same way.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="classes">Classes</DocHeading>
      <p>
        Pass <code>class</code> to any part, like you would to an element. Static and bound classes
        are merged with the attributes the part sets itself, and so are <code>style</code>,
        <code>id</code> and event listeners.
      </p>
      <CodeBlock :snippet="snippets.classes!" />
      <p>
        Base UI's <code>className</code> callback has no counterpart here: style state through data
        attributes instead. When the state should change the content rather than the look, read it
        from the scoped slot: parts pass their state to their default slot.
      </p>
      <CodeBlock :snippet="snippets['slot-state']!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="data-attributes">Data attributes</DocHeading>
        <p>
          Parts describe their state with data attributes, such as <code>data-checked</code>,
          <code>data-disabled</code>, <code>data-highlighted</code>, <code>data-open</code> and
          <code>data-popup-open</code> on a trigger whose popup is open. Boolean attributes are
          present with an empty value when true and absent when false, so select them with
          <code>[data-checked]</code>. Others hold a value, like <code>data-side</code> on a popup
          or <code>data-orientation</code> on a slider. Each part lists its attributes in the API
          reference of its component page.
        </p>
        <CodeBlock :snippet="snippets['data-attributes']!" />
        <p>
          Attributes and variables are also exported as constants, one object per part, if you
          prefer not to repeat the strings in code.
        </p>
        <CodeBlock :snippet="snippets['attribute-names']!" />
      </div>

      <ComponentExample
        id="plan-cards"
        title="Cards from radio state"
        :snippet="stylingDataAttributes"
      >
        <template #caption>
          Each card is a <code class="inline-code">label</code> around a radio. The card styles
          itself from the radio's <code class="inline-code">data-checked</code> and
          <code class="inline-code">data-disabled</code> with
          <code class="inline-code">:has()</code>, so no state is copied into the template.
        </template>
        <StylingDataAttributes />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="css-variables">CSS variables</DocHeading>
        <p>
          Some values only exist at runtime, so the parts that know them set CSS variables. Every
          positioner sets <code>--anchor-width</code> and <code>--anchor-height</code> (the
          trigger's size), <code>--available-width</code> and <code>--available-height</code>
          (the room left between the anchor and the edge of the viewport) and
          <code>--transform-origin</code> (the point on the popup closest to the anchor). Panels
          that open and close expose their measured size, for example
          <code>--accordion-panel-height</code>, and the tabs indicator exposes the active tab's
          position.
        </p>
        <CodeBlock :snippet="snippets['css-variables']!" />
        <p>
          The variables are set on the positioner and inherited by the popup and everything inside
          it, so you can use them on any element in the popup.
        </p>
      </div>

      <ComponentExample
        id="popup-size"
        title="Popup sized to its trigger"
        :snippet="stylingCssVariables"
      >
        <template #caption>
          The popup takes the trigger's width from <code class="inline-code">--anchor-width</code>,
          caps its scrolling list with <code class="inline-code">--available-height</code> and
          scales in from <code class="inline-code">--transform-origin</code>. The list scrolls in a
          scroll area.
        </template>
        <StylingCssVariables />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="animations">Animations</DocHeading>
        <p>
          Popups, panels, backdrops and toasts animate with plain CSS. When a part opens, it is
          mounted with <code>data-starting-style</code> for its first frame, so a transition runs
          from those styles to its normal ones. When it closes, it gets
          <code>data-ending-style</code> and stays mounted until every transition and animation on
          that element has finished. Give both attributes the same hidden styles and the part
          animates in and out.
        </p>
        <CodeBlock :snippet="snippets.transitions!" />
        <p>
          Keyframe animations work as well. Run the entry animation on the part and an exit
          animation under <code>data-ending-style</code>, with <code>forwards</code> so the last
          frame holds until the part unmounts.
        </p>
        <CodeBlock :snippet="snippets.keyframes!" />
        <p>
          The wait only covers the part's own element, so put the exit transition on the part
          itself, not on a child. A part without a transition or animation is removed right away. To
          run code once the exit has finished, listen to <code>openChangeComplete</code> on the
          root. With <code>keep-mounted</code> on the portal, a closed popup stays in the DOM with
          the <code>hidden</code> attribute, which keeps its state, such as a half-filled form.
        </p>
        <CodeBlock :snippet="snippets['keep-mounted']!" />
      </div>

      <ComponentExample
        id="height-transition"
        title="Animating height"
        :snippet="stylingTransitions"
      >
        <template #caption>
          The panel sets <code class="inline-code">--collapsible-panel-height</code> to its measured
          height while it opens and closes. Transition <code class="inline-code">height</code> to
          that variable and set it to 0 in the starting and ending styles.
        </template>
        <StylingTransitions />
      </ComponentExample>

      <ComponentExample id="keyframes" title="Keyframe animations" :snippet="stylingKeyframes">
        <template #caption>
          The same pattern with <code class="inline-code">data-side</code> choosing the direction:
          the popup slides out of its trigger whether it opens above or below it, and reduced motion
          turns both animations off.
        </template>
        <StylingKeyframes />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="rendered-element">Changing the element</DocHeading>
        <p>
          Every part renders a sensible default element, which you can replace. The
          <code>as</code> prop takes a tag name or a component. Props the part does not know, such
          as <code>to</code>, are passed on to it.
        </p>
        <CodeBlock :snippet="snippets.as!" />
        <p>
          With <code>as-child</code>, the part renders nothing of its own and merges its attributes,
          listeners and ref onto its only child instead. This is how you use your own button
          component as a trigger. The child must be one element, or a component that renders a
          single root element and lets attributes fall through to it.
        </p>
        <CodeBlock :snippet="snippets['as-child']!" />
        <CodeBlock :snippet="snippets['icon-button']!" />
        <p>
          Parts that render a <code>&lt;button&gt;</code> by default assume a native button. When
          you render something else, pass <code>:native-button="false"</code> so the part adds the
          button role, makes the element focusable and handles Enter and Space itself.
        </p>
        <CodeBlock :snippet="snippets['native-button']!" />
      </div>

      <ComponentExample
        id="composed-triggers"
        title="One button, two triggers"
        :snippet="stylingComposition"
      >
        <template #caption>
          <code class="inline-code">as-child</code> on
          <code class="inline-code">Tooltip.Trigger</code> merges it into
          <code class="inline-code">Menu.Trigger</code>: one button shows a tooltip on hover and
          opens the menu on press.
        </template>
        <StylingComposition />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="scoped-styles">Scoped styles and CSS modules</DocHeading>
      <p>
        <code>&lt;style scoped&gt;</code> works on every part, including popups that are portaled to
        the body: a part's element receives your component's scope attribute like a plain element
        would. Elements you render inside a part's slot are yours, so they are scoped as usual.
      </p>
      <CodeBlock :snippet="snippets.scoped!" />
      <p>
        With CSS modules, bind the generated class like any other class. Data attribute selectors
        are left untouched by the module transform.
      </p>
      <CodeBlock :snippet="snippets['css-modules']!" />
    </section>

    <section class="prose">
      <DocHeading id="tailwind">Tailwind CSS</DocHeading>
      <p>
        Tailwind 4 has a variant for every data attribute: <code>data-highlighted:</code> applies
        while the attribute is present, and <code>data-[side=top]:</code> matches a value. CSS
        variables are read with the parenthesis shorthand, as in <code>w-(--anchor-width)</code> or
        <code>origin-(--transform-origin)</code>.
      </p>
      <CodeBlock :snippet="snippets.tailwind!" />
      <p>
        To style a child from its parent's state, mark the part as a <code>group</code> and use
        <code>group-data-*</code> variants.
      </p>
      <CodeBlock :snippet="snippets['tailwind-group']!" />
    </section>
  </DocPage>
</template>
