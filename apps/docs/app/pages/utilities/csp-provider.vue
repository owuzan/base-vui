<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CspProviderDisableStyles from '~/components/demos/csp-provider/CspProviderDisableStyles.vue'
import cspProviderDisableStyles from '~/components/demos/csp-provider/CspProviderDisableStyles.vue?highlight'
import CspProviderHero from '~/components/demos/csp-provider/CspProviderHero.vue'
import cspProviderHero from '~/components/demos/csp-provider/CspProviderHero.vue?highlight'
import CspProviderScripts from '~/components/demos/csp-provider/CspProviderScripts.vue'
import cspProviderScripts from '~/components/demos/csp-provider/CspProviderScripts.vue?highlight'
import snippets from '~/snippets/csp-provider.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import cspProviderApi from 'virtual:component-api/csp-provider'

const description =
  'Configures the inline style and script elements that components render under a Content Security Policy.'

useHead({ title: 'CSP Provider', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'supplying-a-nonce', label: 'Supplying a nonce', depth: 3 as const },
  { id: 'disabling-style-elements', label: 'Disabling style elements', depth: 3 as const },
  { id: 'inline-style-attributes', label: 'Inline style attributes', depth: 3 as const },
  { id: 'examples', label: 'Examples' },
  { id: 'inline-scripts', label: 'Inline scripts', depth: 3 as const },
  { id: 'without-style-elements', label: 'Without style elements', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="CSP Provider" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/csp-provider`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/utils/csp-provider"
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
      <ComponentExample :snippet="cspProviderHero">
        <CspProviderHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>CSPProvider ships in the main package as a single component.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Wrap your app, or the part of it that needs the settings, in <code>CSPProvider</code>. It
        renders no element: every component inside reads its settings from the nearest provider.
        Nested providers replace the outer settings instead of merging with them, so repeat the
        <code>nonce</code> on an inner provider that only changes <code>disableStyleElements</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>A few components render inline elements that a strict policy would block:</p>
      <ul>
        <li>
          <code>ScrollArea.Viewport</code> injects a <code>&lt;style&gt;</code> element that hides
          the native scrollbars.
        </li>
        <li>
          <code>Select.Popup</code>, or <code>Select.List</code> when it is rendered, injects one
          while the popup is aligned with the trigger (<code>alignItemWithTrigger</code>).
        </li>
        <li>
          <code>PasswordField.Input</code> injects one that hides the reveal button Edge adds to
          password inputs.
        </li>
        <li>
          <code>Tabs.Indicator</code> with <code>renderBeforeHydration</code> server-renders a
          <code>&lt;script&gt;</code> that places the indicator before the app hydrates.
        </li>
      </ul>
      <p>
        Each <code>&lt;style&gt;</code> element is added to the document head once, the first time a
        component needs it.
      </p>

      <DocHeading id="supplying-a-nonce" :level="3">Supplying a nonce</DocHeading>
      <p>
        Generate a random nonce for every response and allow it in the
        <code>script-src</code> and <code>style-src-elem</code> directives of your policy.
      </p>
      <CodeBlock :snippet="snippets.server!" />
      <p>
        Then pass the same value to <code>nonce</code>. Render it on the server and on the client,
        since style elements are also created in the browser after hydration.
      </p>
      <CodeBlock :snippet="snippets.nonce!" />

      <DocHeading id="disabling-style-elements" :level="3">Disabling style elements</DocHeading>
      <p>
        If you would rather not use a nonce for styles, set <code>disableStyleElements</code>.
        Components then skip their <code>&lt;style&gt;</code> elements and keep adding the classes
        and attributes they target, so the rules can come from your own stylesheet. Inline scripts
        are not affected: they always need a nonce.
      </p>
      <CodeBlock :snippet="snippets.disable!" />
      <CodeBlock :snippet="snippets.styles!" />

      <DocHeading id="inline-style-attributes" :level="3">Inline style attributes</DocHeading>
      <p>
        <code>CSPProvider</code> does not cover <code>style</code> attributes, which many parts set
        for positioning and CSS variables. Those fall under <code>style-src-attr</code>. Either
        allow <code>'unsafe-inline'</code> for that directive, a lower risk than allowing inline
        style elements; render the affected components only on the client, where styles set from
        script are not blocked; or override the inline styles in your stylesheet and review them on
        every upgrade.
      </p>
      <CodeBlock :snippet="snippets.attributes!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="inline-scripts" title="Inline scripts" :snippet="cspProviderScripts">
        <template #caption>
          With <code class="inline-code">renderBeforeHydration</code>, the tab indicator ships a
          small script in the server HTML. The provider's <code class="inline-code">nonce</code> is
          rendered on it so the policy lets it run.
        </template>
        <CspProviderScripts />
      </ComponentExample>

      <ComponentExample
        id="without-style-elements"
        title="Without style elements"
        :snippet="cspProviderDisableStyles"
      >
        <template #caption>
          Under <code class="inline-code">disableStyleElements</code> the popup still gets the
          <code class="inline-code">base-ui-disable-scrollbar</code> class while it is aligned with
          the trigger; the rule that hides its scrollbar comes from your stylesheet.
        </template>
        <CspProviderDisableStyles />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="CSPProvider" :parts="cspProviderApi" />
    </section>
  </DocPage>
</template>
