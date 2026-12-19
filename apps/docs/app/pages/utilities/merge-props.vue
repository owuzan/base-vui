<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import MergePropsFunction from '~/components/demos/merge-props/MergePropsFunction.vue'
import mergePropsFunction from '~/components/demos/merge-props/MergePropsFunction.vue?highlight'
import MergePropsHandlerOrder from '~/components/demos/merge-props/MergePropsHandlerOrder.vue'
import mergePropsHandlerOrder from '~/components/demos/merge-props/MergePropsHandlerOrder.vue?highlight'
import MergePropsHero from '~/components/demos/merge-props/MergePropsHero.vue'
import mergePropsHero from '~/components/demos/merge-props/MergePropsHero.vue?highlight'
import MergePropsUseRender from '~/components/demos/merge-props/MergePropsUseRender.vue'
import mergePropsUseRender from '~/components/demos/merge-props/MergePropsUseRender.vue?highlight'
import snippets from '~/snippets/merge-props.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'

const description =
  'Merges several sets of props into one, combining classes, styles and event handlers.'

useHead({ title: 'mergeProps', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'how-merging-works', label: 'How merging works', depth: 3 as const },
  { id: 'preventing-base-ui-handlers', label: "Preventing Base UI's handlers", depth: 3 as const },
  { id: 'passing-a-function', label: 'Passing a function', depth: 3 as const },
  { id: 'merging-an-array', label: 'Merging an array', depth: 3 as const },
  { id: 'examples', label: 'Examples' },
  { id: 'handler-order', label: 'Handler order', depth: 3 as const },
  { id: 'wrapping-merged-props', label: 'Wrapping merged props', depth: 3 as const },
  { id: 'components-with-use-render', label: 'Components with useRender', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="mergeProps" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.github}/blob/main/packages/vue-base/src/utils/mergeProps.ts`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/utils/merge-props"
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
      <ComponentExample :snippet="mergePropsHero">
        <MergePropsHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        <code>mergeProps</code> ships in the main package, together with its helpers and the
        <code>BaseUIEvent</code> type.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>mergeProps</code> combines several props objects, for example the props a component
        passes to your element and your own, into one object you can bind with
        <code>v-bind</code> or pass to <code>h()</code>. It works like <code>Object.assign</code>
        (the rightmost value wins), with a few special cases so classes, styles and listeners
        combine instead of replacing each other.
      </p>
      <p>
        A typical use is a component passed to <code>as</code>: it receives the part's props as
        attributes, and merging your listener to the right lets it run first and stop the part's own
        handler.
      </p>
      <CodeBlock :snippet="snippets.usage!" />

      <DocHeading id="how-merging-works" :level="3">How merging works</DocHeading>
      <ul>
        <li>
          For most keys the rightmost value wins, including <code>undefined</code>.
          <code>ref</code> is not merged either: only the rightmost one is kept.
        </li>
        <li>
          <code>class</code> and <code>className</code> are concatenated right to left (rightmost
          first) into <code>class</code>. Any Vue class value works: strings, arrays and objects.
        </li>
        <li>
          <code>style</code> values are merged, keys from the rightmost style winning. String styles
          are normalized to objects first.
        </li>
        <li>
          Listeners (<code>onClick</code>, <code>onKeydown</code>, ...) are chained and run right to
          left, so the rightmost runs first. Arrays of handlers, as Vue builds them, are supported.
        </li>
      </ul>
      <CodeBlock :snippet="snippets.rules!" />

      <DocHeading id="preventing-base-ui-handlers" :level="3">
        Preventing Base UI's handlers
      </DocHeading>
      <p>
        When a handler receives a DOM event, <code>mergeProps</code> adds
        <code>event.preventBaseUIHandler()</code>. Calling it skips every handler merged to its
        left, typically the component's internal logic. It does not call
        <code>preventDefault()</code> or <code>stopPropagation()</code>. Handlers called with
        anything other than an <code>Event</code> always all run.
      </p>
      <p>
        Listeners you put directly on a base-vui part (<code>@click</code>) run after the part's own
        handlers, following Vue's order, so they cannot prevent them. Merge your props to the right
        of the part's props instead: in a component passed to <code>as</code>, as above, or in your
        own components built with
        <NuxtLink to="/utilities/use-render"><code>useRender</code></NuxtLink
        >.
      </p>

      <DocHeading id="passing-a-function" :level="3">Passing a function</DocHeading>
      <p>
        Each argument can also be a function. It receives the props merged so far (left to right)
        and returns the next props, which replace them entirely. Handlers are not chained for you:
        call the previous ones yourself. Handlers returned by a function are not skipped by
        <code>preventBaseUIHandler()</code>; check <code>event.baseUIHandlerPrevented</code> in them
        when that matters.
      </p>
      <CodeBlock :snippet="snippets.function!" />

      <DocHeading id="merging-an-array" :level="3">Merging an array</DocHeading>
      <p>
        <code>mergeProps</code> takes any number of arguments. When the props are already in an
        array, pass it to <code>mergePropsN</code>, which merges the same way.
      </p>
      <CodeBlock :snippet="snippets['merge-props-n']!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="handler-order" title="Handler order" :snippet="mergePropsHandlerOrder">
        <template #caption>
          Three sets of <code class="inline-code">onClick</code> handlers merged into one button run
          right to left. Turn on the switch to call
          <code class="inline-code">preventBaseUIHandler()</code> in the rightmost one and skip the
          others.
        </template>
        <MergePropsHandlerOrder />
      </ComponentExample>

      <ComponentExample
        id="wrapping-merged-props"
        title="Wrapping merged props"
        :snippet="mergePropsFunction"
      >
        <template #caption>
          A function argument receives the props merged so far and returns their replacement. Here
          it wraps the save handler to also count clicks, calling the original itself.
        </template>
        <MergePropsFunction />
      </ComponentExample>

      <ComponentExample
        id="components-with-use-render"
        title="Components with useRender"
        :snippet="mergePropsUseRender"
      >
        <template #caption>
          A tag built with <code class="inline-code">useRender</code> merges its own click handler
          with the caller's attributes, so a caller's <code class="inline-code">@click</code> runs
          first and can keep a pinned tag from being removed.
        </template>
        <MergePropsUseRender />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>

      <section class="api-part" aria-labelledby="api-merge-props">
        <DocHeading id="api-merge-props" :level="3">mergeProps</DocHeading>
        <p class="api-part-description">
          Merges props objects left to right and returns the result. Takes any number of arguments.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              mergeProps parameters and return value
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Parameter</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">...props</code></td>
                <td><code class="props-type">MergePropsInput[]</code></td>
                <td class="props-description">
                  Props objects, or functions that receive the props merged so far and return the
                  next ones. <code>null</code> and <code>undefined</code> are skipped.
                </td>
              </tr>
              <tr>
                <td><code class="props-name">returns</code></td>
                <td><code class="props-type">Record&lt;string, unknown&gt;</code></td>
                <td class="props-description">A new object with the merged props.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="api-part" aria-labelledby="api-merge-props-n">
        <DocHeading id="api-merge-props-n" :level="3">mergePropsN</DocHeading>
        <p class="api-part-description">
          Merges an array of props the same way as <code class="inline-code">mergeProps</code>.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              mergePropsN parameters and return value
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Parameter</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">props</code></td>
                <td><code class="props-type">MergePropsInput[]</code></td>
                <td class="props-description">The props to merge, leftmost first.</td>
              </tr>
              <tr>
                <td><code class="props-name">returns</code></td>
                <td><code class="props-type">Record&lt;string, unknown&gt;</code></td>
                <td class="props-description">A new object with the merged props.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="api-part" aria-labelledby="api-make-event-preventable">
        <DocHeading id="api-make-event-preventable" :level="3">makeEventPreventable</DocHeading>
        <p class="api-part-description">
          Adds <code class="inline-code">preventBaseUIHandler()</code> to an event, for handlers you
          chain yourself. Calling it more than once is safe.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              makeEventPreventable parameters and return value
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Parameter</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">event</code></td>
                <td><code class="props-type">Event</code></td>
                <td class="props-description">The DOM event to extend.</td>
              </tr>
              <tr>
                <td><code class="props-name">returns</code></td>
                <td><code class="props-type">BaseUIEvent&lt;Event&gt;</code></td>
                <td class="props-description">The same event object.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="api-part" aria-labelledby="api-merge-class-names">
        <DocHeading id="api-merge-class-names" :level="3">mergeClassNames</DocHeading>
        <p class="api-part-description">
          Concatenates two class values the way <code class="inline-code">mergeProps</code> does:
          <code class="inline-code">mergeClassNames('a', 'b')</code> returns
          <code class="inline-code">'b a'</code>.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              mergeClassNames parameters and return value
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Parameter</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">ours</code></td>
                <td><code class="props-type">unknown</code></td>
                <td class="props-description">
                  The class merged to the left. Any Vue class value.
                </td>
              </tr>
              <tr>
                <td><code class="props-name">theirs</code></td>
                <td><code class="props-type">unknown</code></td>
                <td class="props-description">
                  The class merged to the right. It comes first in the result.
                </td>
              </tr>
              <tr>
                <td><code class="props-name">returns</code></td>
                <td><code class="props-type">string | undefined</code></td>
                <td class="props-description">
                  The combined class string, <code>undefined</code> when it is empty.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="api-part" aria-labelledby="api-base-ui-event">
        <DocHeading id="api-base-ui-event" :level="3">BaseUIEvent</DocHeading>
        <p class="api-part-description">
          The type of a DOM event passed to merged handlers:
          <code class="inline-code">BaseUIEvent&lt;MouseEvent&gt;</code>.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              BaseUIEvent members
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Member</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">preventBaseUIHandler</code></td>
                <td><code class="props-type">() =&gt; void</code></td>
                <td class="props-description">
                  Skips the handlers merged to the left of the current one.
                </td>
              </tr>
              <tr>
                <td><code class="props-name">baseUIHandlerPrevented</code></td>
                <td><code class="props-type">boolean | undefined</code></td>
                <td class="props-description">
                  <code>true</code> once <code>preventBaseUIHandler()</code> has been called.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  </DocPage>
</template>
