<script setup lang="ts">
import { useHead } from '#imports'
import { PhGithubLogo } from '@phosphor-icons/vue'
import SsrAndNuxtAvatar from '~/components/demos/ssr-and-nuxt/SsrAndNuxtAvatar.vue'
import ssrAndNuxtAvatar from '~/components/demos/ssr-and-nuxt/SsrAndNuxtAvatar.vue?highlight'
import SsrAndNuxtPortal from '~/components/demos/ssr-and-nuxt/SsrAndNuxtPortal.vue'
import ssrAndNuxtPortal from '~/components/demos/ssr-and-nuxt/SsrAndNuxtPortal.vue?highlight'
import SsrAndNuxtTabs from '~/components/demos/ssr-and-nuxt/SsrAndNuxtTabs.vue'
import ssrAndNuxtTabs from '~/components/demos/ssr-and-nuxt/SsrAndNuxtTabs.vue?highlight'
import SsrAndNuxtValues from '~/components/demos/ssr-and-nuxt/SsrAndNuxtValues.vue'
import ssrAndNuxtValues from '~/components/demos/ssr-and-nuxt/SsrAndNuxtValues.vue?highlight'
import snippets from '~/snippets/ssr-and-nuxt.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'

const description =
  'Render every component on the server, hydrate without mismatches and set the package up in Nuxt.'

useHead({ title: 'SSR and Nuxt', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'nuxt-setup', label: 'Nuxt setup' },
  { id: 'server-output', label: 'What the server renders' },
  { id: 'ids', label: 'Ids' },
  { id: 'portals', label: 'Portals' },
  { id: 'popups-after-hydration', label: 'Popups after hydration', depth: 3 as const },
  { id: 'client-only', label: 'Client-only behavior' },
  { id: 'server-values', label: 'Labels and formatted values', depth: 3 as const },
  { id: 'tab-indicator', label: 'Tab indicator before hydration', depth: 3 as const },
  { id: 'avatar-images', label: 'Avatar images', depth: 3 as const },
  { id: 'hydration-safe-state', label: 'Hydration-safe state' },
  { id: 'global-toasts', label: 'Global toasts' },
  { id: 'checklist', label: 'Checklist' },
]
</script>

<template>
  <DocPage title="SSR and Nuxt" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.github}/tree/main/packages/vue-base/tests/ssr`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the server rendering tests on GitHub"
        aria-label="View the server rendering tests on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
    </template>

    <section class="prose">
      <p>
        Every part of {{ site.name }} renders on the server and hydrates on the client without
        warnings. It touches <code>window</code> and <code>document</code> only in the browser, so
        it works the same in Nuxt, in a custom Vite SSR setup and on prerendered sites. This
        documentation is a prerendered Nuxt app built from the same components.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="nuxt-setup">Nuxt setup</DocHeading>
      <p>
        Install the package and import parts where you use them. There is no Nuxt module, plugin or
        <code>build.transpile</code> entry to add: the package is plain ES modules and ships no CSS.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <p>Register your own stylesheet for the parts like any other global CSS.</p>
      <CodeBlock :snippet="snippets.nuxtConfig!" />
      <p>
        Then use the components in pages and components. Nuxt auto-imports its own helpers, such as
        <code>navigateTo</code>; the parts come from an explicit import.
      </p>
      <CodeBlock :snippet="snippets.component!" />
      <p>
        Nothing changes for client-rendered routes (<code>ssr: false</code> or a
        <code>routeRules</code> entry) or for <code>nuxt generate</code>: the components behave the
        same with and without a server render.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="server-output">What the server renders</DocHeading>
      <p>
        Parts render their element with its ARIA attributes, data attributes and inline styles on
        the server. A checked switch already has <code>data-checked</code>, the selected tab
        <code>aria-selected="true"</code> and an open accordion item <code>data-open</code>, so your
        CSS styles the page before any JavaScript runs. Hydration then attaches event handlers to
        that markup without re-rendering it.
      </p>
      <CodeBlock :snippet="snippets.serverHtml!" />
      <p>
        Hidden inputs that make components work in native forms, such as the checkbox above, are
        rendered too, so native forms see the initial values before the page is interactive.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="ids">Ids</DocHeading>
      <p>
        Parts that point at each other, such as a label and its control or a trigger and its popup,
        are linked with ids. They come from Vue's <code>useId()</code>, which derives each id from
        the component's place in the tree, so the server and the client produce the same ones:
        <code>base-ui-label-v-0</code>, <code>base-ui-control-v-1</code>. Pass <code>id</code> to a
        part to use your own; the parts that reference it follow.
      </p>
      <CodeBlock :snippet="snippets.ids!" />
      <p>
        Vue prefixes generated ids with <code>app.config.idPrefix</code>, <code>v</code> by default.
        When two Vue apps render into the same document, give one of them its own prefix so their
        ids cannot collide. Set it in a plugin that runs on both sides, without a
        <code>.client</code> or <code>.server</code> suffix, so the server and the client agree.
      </p>
      <CodeBlock :snippet="snippets.idPrefix!" />
    </section>

    <section>
      <div class="prose ssr-and-nuxt-lead">
        <DocHeading id="portals">Portals</DocHeading>
        <p>
          Popups teleport to <code>document.body</code> through their <code>Portal</code> part. The
          server has no body to teleport into, so portaled content is left out of the server HTML
          and renders right after hydration instead. The trigger is still server-rendered with its
          state. This applies to popups that start open with <code>default-open</code> and to popups
          kept in the DOM with <code>keep-mounted</code> as well: both appear once the page has
          hydrated, without a hydration mismatch.
        </p>
        <p>
          Content that only lives inside a dialog, menu, popover or tooltip is therefore not in the
          HTML that crawlers and visitors without JavaScript receive. Keep anything that matters for
          search on the page itself.
        </p>
      </div>

      <ComponentExample
        id="popups-after-hydration"
        title="Popups after hydration"
        :snippet="ssrAndNuxtPortal"
      >
        <template #caption>
          The popup uses <code class="inline-code">keep-mounted</code>, yet the server HTML has no
          trace of it: the readout says <code class="inline-code">no</code> there and switches as
          soon as the portal mounts on the client.
        </template>
        <SsrAndNuxtPortal />
      </ComponentExample>
    </section>

    <section>
      <div class="prose ssr-and-nuxt-lead">
        <DocHeading id="client-only">Client-only behavior</DocHeading>
        <p>
          Some work needs a real DOM and only happens in the browser. None of it needs a
          <code>&lt;ClientOnly&gt;</code> wrapper; the components hold it back until they are
          mounted.
        </p>
        <ul>
          <li>
            Positioners measure the anchor and set <code>--anchor-width</code>,
            <code>--available-height</code> and the other positioning variables.
          </li>
          <li>
            Tabs, radio groups, toolbars, menus and lists read the order of their items from the DOM
            after mounting. Arrow-key navigation works once the page has hydrated.
          </li>
          <li>
            Focus trapping, scroll lock, hiding outside content from assistive technology and
            dismissing on outside presses start when a popup opens, which is always in the browser.
          </li>
          <li>
            Toast timers start in the browser, so a server render never leaves a timer behind.
          </li>
          <li>Avatar images load in the browser; the server renders the fallback.</li>
        </ul>
        <p>A few things are worth setting up so the server HTML already shows the final result.</p>
      </div>

      <ComponentExample
        id="server-values"
        title="Labels and formatted values"
        :snippet="ssrAndNuxtValues"
      >
        <template #caption>
          Pass <code class="inline-code">items</code> to a select so its value renders as a label on
          the server; without it the trigger shows the raw value until the items have rendered.
          Meter, Progress and Slider format with <code class="inline-code">en-US</code> during the
          server render and hydration and switch to the browser's locale afterwards, so set
          <code class="inline-code">locale</code> to keep one format.
        </template>
        <SsrAndNuxtValues />
      </ComponentExample>

      <ComponentExample
        id="tab-indicator"
        title="Tab indicator before hydration"
        :snippet="ssrAndNuxtTabs"
      >
        <template #caption>
          The indicator is measured after hydration. With
          <code class="inline-code">render-before-hydration</code> it is server-rendered with a
          small inline script that positions it, so it does not pop in. Under a
          <code class="inline-code">CSPProvider</code> the script gets its nonce.
        </template>
        <SsrAndNuxtTabs />
      </ComponentExample>

      <ComponentExample id="avatar-images" title="Avatar images" :snippet="ssrAndNuxtAvatar">
        <template #caption>
          The server renders the initials. In the browser the image loads off-screen and replaces
          the fallback once it is ready, so a broken or slow image never shows.
        </template>
        <SsrAndNuxtAvatar />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="hydration-safe-state">Hydration-safe state</DocHeading>
      <p>
        The components render whatever state you give them, so the first client render has to use
        the same state as the server. Values that only exist in the browser, such as
        <code>localStorage</code>, <code>window.matchMedia()</code> or the current time, belong in
        <code>onMounted</code>: render a default on both sides, then switch.
      </p>
      <CodeBlock :snippet="snippets.mismatch!" />
      <p>
        When Nuxt renders on request, a cookie is the better place for UI state the server should
        know about. <code>useCookie</code> reads it on the server and in the browser, so the page
        arrives with the panel already open and nothing changes during hydration. Prerendered pages
        are built once, without the visitor's cookies; restore the value after mounting there.
      </p>
      <CodeBlock :snippet="snippets.cookie!" />
      <p>
        For your own ids, use <code>useId()</code> rather than <code>Math.random()</code> or a
        counter, for the same reason the components do.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="global-toasts">Global toasts</DocHeading>
      <p>
        A manager from <code>createToastManager()</code> lets any module add toasts. On the server
        that module is shared by every request, so <code>Toast.Provider</code> only subscribes to
        the manager in the browser: a server render never holds on to it. Toasts added while
        rendering on the server do not reach the page; add them from client code such as event
        handlers and <code>onMounted</code>.
      </p>
      <CodeBlock :snippet="snippets.toastManager!" />
      <p>
        Wrap the app in the provider and render the toasts next to the page. Nuxt auto-imports the
        exports of <code>app/utils</code> and the components in <code>app/components</code>, so
        <code>toastManager</code> and <code>AppToaster</code> need no import.
      </p>
      <CodeBlock :snippet="snippets.toastApp!" />
      <CodeBlock :snippet="snippets.toaster!" />
      <CodeBlock :snippet="snippets.toastUse!" />
      <p>
        See the <NuxtLink to="/components/toast">Toast</NuxtLink> page for styling, positions and
        promise toasts.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="checklist">Checklist</DocHeading>
      <ul>
        <li>Import parts from <code>base-vui</code>; no module or plugin is needed.</li>
        <li>Pass <code>items</code> to Select so its value renders as a label.</li>
        <li>
          Set <code>locale</code> on components that format numbers when the server and the browser
          may use different locales.
        </li>
        <li>
          Read browser-only state in <code>onMounted</code>, or from a cookie when rendering on
          request.
        </li>
        <li>Expect popups to appear after hydration and keep searchable content out of them.</li>
        <li>Add toasts from client code.</li>
      </ul>
    </section>
  </DocPage>
</template>
