<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import UseRenderCallback from '~/components/demos/use-render/UseRenderCallback.vue'
import useRenderCallback from '~/components/demos/use-render/UseRenderCallback.vue?highlight'
import UseRenderElement from '~/components/demos/use-render/UseRenderElement.vue'
import useRenderElement from '~/components/demos/use-render/UseRenderElement.vue?highlight'
import UseRenderHero from '~/components/demos/use-render/UseRenderHero.vue'
import useRenderHero from '~/components/demos/use-render/UseRenderHero.vue?highlight'
import UseRenderMergingProps from '~/components/demos/use-render/UseRenderMergingProps.vue'
import useRenderMergingProps from '~/components/demos/use-render/UseRenderMergingProps.vue?highlight'
import UseRenderMergingRefs from '~/components/demos/use-render/UseRenderMergingRefs.vue'
import useRenderMergingRefs from '~/components/demos/use-render/UseRenderMergingRefs.vue?highlight'
import snippets from '~/snippets/use-render.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'

const description =
  'Builds custom components that support render, as and as-child like the components in base-vui.'

useHead({ title: 'useRender', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'state-attributes', label: 'State and data attributes', depth: 3 as const },
  { id: 'typescript', label: 'TypeScript', depth: 3 as const },
  { id: 'examples', label: 'Examples' },
  { id: 'render-function', label: 'Render function', depth: 3 as const },
  { id: 'changing-the-element', label: 'Changing the element', depth: 3 as const },
  { id: 'merging-props', label: 'Merging props', depth: 3 as const },
  { id: 'merging-refs', label: 'Merging refs', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]

const parameters = [
  {
    name: 'defaultTagName',
    type: 'string',
    default: "'div'",
    description: 'The tag rendered when neither `render` nor `as` is given.',
  },
  {
    name: 'render',
    type: 'UseRenderRenderProp<State>',
    description:
      'An element or a render function that overrides the default element. Ignored when `as` or `asChild` is set.',
  },
  {
    name: 'as',
    type: 'string | Component',
    description: 'A tag or component to render in place of the default element.',
  },
  {
    name: 'asChild',
    type: 'boolean',
    default: 'false',
    description: 'Renders the single default slot child, merging the props onto it.',
  },
  {
    name: 'props',
    type: 'Record<string, unknown>',
    description:
      'Props for the rendered element, usually `mergeProps(ownProps, attrs)`. A `ref` inside is merged with `ref`.',
  },
  {
    name: 'state',
    type: 'State',
    description:
      'The component state. Each key becomes a `data-*` attribute, and the object is passed to `render` and to the default slot.',
  },
  {
    name: 'stateAttributesMapping',
    type: 'StateAttributesMapping<State>',
    description:
      'Custom conversion from state keys to data attributes. Return `null` to omit the attribute.',
  },
  {
    name: 'ref',
    type: 'UseRenderRef | UseRenderRef[]',
    description:
      'Template refs or function refs that receive the rendered DOM element, also through components and `asChild`.',
  },
  {
    name: 'enabled',
    type: 'boolean',
    default: 'true',
    description: 'When `false`, nothing is rendered.',
  },
  {
    name: 'slots',
    type: '{ default?: (state: State) => VNodeChild }',
    description: 'The component slots. The default slot is the content and receives `state`.',
  },
]

const types = [
  {
    name: 'UseRenderComponentProps',
    description:
      'The public props of a component built with `useRender`: `as`, `asChild` and `render`. Takes the state type.',
  },
  {
    name: 'UseRenderRenderProp',
    description:
      'A VNode, or a function `(props, state, children) => VNodeChild`. `children` is the default slot content.',
  },
  {
    name: 'UseRenderParameters',
    description: 'The parameter object described above, generic over the state.',
  },
  {
    name: 'UseRenderRef',
    description: 'A `Ref` or a function ref that receives the element, or `null`.',
  },
]
</script>

<template>
  <DocPage title="useRender" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.github}/blob/main/packages/vue-base/src/internal/primitive/useRender.ts`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/utils/use-render"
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
      <ComponentExample :snippet="useRenderHero">
        <UseRenderHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        <code>useRender</code> ships in the main package, together with
        <NuxtLink to="/utilities/merge-props"><code>mergeProps</code></NuxtLink> and the types for
        your component props.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>useRender</code> returns a render function. Return it from the <code>setup</code> of a
        component defined with <code>defineComponent</code>; it cannot be used in
        <code>&lt;script setup&gt;</code>, which compiles its own template. Pass the parameters as a
        getter so props, attrs and state are read again on every render, and set
        <code>inheritAttrs: false</code> so attrs only reach the element through <code>props</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Consumers can then swap the element with <code>render</code>, <code>as</code> or
        <code>as-child</code>, the same way they do with the components in this library. Use this to
        compose behavior and handlers, and keep the default tag where you can: attributes such as
        <code>type="button"</code> only mean something on the element they were written for.
      </p>

      <DocHeading id="state-attributes" :level="3">State and data attributes</DocHeading>
      <p>
        Every key in <code>state</code> becomes a data attribute on the element:
        <code>true</code> renders an empty attribute, other truthy values render as strings, and
        falsy values are left out. Keys are lowercased, so <code>{ odd: true }</code> gives
        <code>data-odd</code>. Style on them like on any part.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        Use <code>stateAttributesMapping</code> to rename an attribute or render it only for some
        values.
      </p>
      <CodeBlock :snippet="snippets['state-mapping']!" />

      <DocHeading id="typescript" :level="3">TypeScript</DocHeading>
      <p>
        Extend <code>UseRenderComponentProps</code> for the public props of your component. Its type
        argument is the state, which types the arguments of a <code>render</code> function. Vue
        attrs are untyped, so there is no counterpart to Base UI's
        <code>useRender.ElementProps</code>.
      </p>
      <CodeBlock :snippet="snippets.types!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="render-function" title="Render function" :snippet="useRenderCallback">
        <template #caption>
          Pass a function to <code class="inline-code">render</code> to build the element yourself.
          It receives the merged props, the state and the slot content, so the icon can follow
          <code class="inline-code">state.odd</code>.
        </template>
        <UseRenderCallback />
      </ComponentExample>

      <ComponentExample
        id="changing-the-element"
        title="Changing the element"
        :snippet="useRenderElement"
      >
        <template #caption>
          <code class="inline-code">as</code> takes a tag or a component,
          <code class="inline-code">render</code> takes a VNode, and
          <code class="inline-code">as-child</code> merges the props onto the element you put in the
          slot.
        </template>
        <UseRenderElement />
      </ComponentExample>

      <ComponentExample id="merging-props" title="Merging props" :snippet="useRenderMergingProps">
        <template #caption>
          <code class="inline-code">mergeProps(ownProps, attrs)</code> runs both click handlers and
          joins the classes. The consumer's handler runs first and can call
          <code class="inline-code">event.preventBaseUIHandler()</code> to skip the internal one.
        </template>
        <UseRenderMergingProps />
      </ComponentExample>

      <ComponentExample id="merging-refs" title="Merging refs" :snippet="useRenderMergingRefs">
        <template #caption>
          The component keeps its own ref through the <code class="inline-code">ref</code> parameter
          to resize the textarea. A template ref on the component still resolves the same element
          through <code class="inline-code">$el</code>.
        </template>
        <UseRenderMergingRefs />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>

      <section class="api-part" aria-labelledby="api-parameters">
        <DocHeading id="api-parameters" :level="3">Parameters</DocHeading>
        <p class="api-part-description">
          <code class="inline-code">useRender(parameters)</code> takes an object, a ref or a getter.
          Prefer a getter so the values are read on every render.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              useRender parameters
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Parameter</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col" data-col="default">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in parameters" :key="row.name">
                <td>
                  <code class="props-name">{{ row.name }}</code>
                </td>
                <td>
                  <code class="props-type">{{ row.type }}</code>
                </td>
                <td>
                  <code v-if="row.default" class="props-default">{{ row.default }}</code>
                  <span v-else class="props-empty" aria-label="No default">-</span>
                </td>
                <td class="props-description"><InlineMarkdown :text="row.description" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="api-part" aria-labelledby="api-return-value">
        <DocHeading id="api-return-value" :level="3">Return value</DocHeading>
        <p class="api-part-description">
          A render function, <code class="inline-code">() =&gt; VNode | null</code>. Return it from
          <code class="inline-code">setup</code>. It renders nothing when
          <code class="inline-code">enabled</code> is <code class="inline-code">false</code>.
        </p>
      </section>

      <section class="api-part" aria-labelledby="api-types">
        <DocHeading id="api-types" :level="3">Types</DocHeading>
        <p class="api-part-description">Exported from <code class="inline-code">base-vui</code>.</p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              useRender types
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in types" :key="row.name">
                <td>
                  <code class="props-name">{{ row.name }}</code>
                </td>
                <td class="props-description"><InlineMarkdown :text="row.description" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  </DocPage>
</template>
