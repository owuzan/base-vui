<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import AvatarAccountMenu from '~/components/demos/avatar/AvatarAccountMenu.vue'
import avatarAccountMenu from '~/components/demos/avatar/AvatarAccountMenu.vue?highlight'
import AvatarFallback from '~/components/demos/avatar/AvatarFallback.vue'
import avatarFallback from '~/components/demos/avatar/AvatarFallback.vue?highlight'
import AvatarGroup from '~/components/demos/avatar/AvatarGroup.vue'
import avatarGroup from '~/components/demos/avatar/AvatarGroup.vue?highlight'
import AvatarHero from '~/components/demos/avatar/AvatarHero.vue'
import avatarHero from '~/components/demos/avatar/AvatarHero.vue?highlight'
import AvatarInDialog from '~/components/demos/avatar/AvatarInDialog.vue'
import avatarInDialog from '~/components/demos/avatar/AvatarInDialog.vue?highlight'
import AvatarLazy from '~/components/demos/avatar/AvatarLazy.vue'
import avatarLazy from '~/components/demos/avatar/AvatarLazy.vue?highlight'
import AvatarUpload from '~/components/demos/avatar/AvatarUpload.vue'
import avatarUpload from '~/components/demos/avatar/AvatarUpload.vue?highlight'
import snippets from '~/snippets/avatar.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import avatarApi from 'virtual:component-api/avatar'

const description = 'An image that represents a user or entity, with a fallback while it loads.'

useHead({ title: 'Avatar', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'fallback', label: 'Fallback', depth: 3 as const },
  { id: 'loading-status', label: 'Loading status', depth: 3 as const },
  { id: 'group', label: 'Avatar group', depth: 3 as const },
  { id: 'account-menu', label: 'Account menu', depth: 3 as const },
  { id: 'lazy-loading', label: 'Lazy loading', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Avatar" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/avatar`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/avatar`"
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
      <ComponentExample :snippet="avatarHero">
        <AvatarHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Avatar ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Avatar.Image</code> loads its source off-screen and only renders the
        <code>&lt;img&gt;</code> once it has loaded, so a broken image never flashes. Until then,
        and whenever the source is missing or fails, <code>Avatar.Fallback</code> shows instead.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Size the root and clip it, then stack the image over the fallback so
        the two can cross-fade: the image gets <code>data-starting-style</code> on its first frame.
        With <code>keep-mounted</code> it also exposes <code>data-loading</code> and
        <code>data-error</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="fallback" title="Fallback" :snippet="avatarFallback">
        <template #caption>
          Initials or an icon fill in when there is no image. A
          <code class="inline-code">delay</code> on the fallback keeps it from flashing while a fast
          image loads.
        </template>
        <AvatarFallback />
      </ComponentExample>

      <ComponentExample id="loading-status" title="Loading status" :snippet="avatarUpload">
        <template #caption>
          The avatar follows changes to <code class="inline-code">src</code>. Upload a photo to see
          <code class="inline-code">loading-status-change</code> report each step; without a source
          the status is <code class="inline-code">error</code> and the fallback shows.
        </template>
        <AvatarUpload />
      </ComponentExample>

      <ComponentExample id="group" title="Avatar group" :snippet="avatarGroup">
        <template #caption>
          Overlapping avatars rendered inside toggle buttons filter tasks by assignee. Each one
          shows the person's name in a tooltip, since the photo alone is not a label.
        </template>
        <AvatarGroup />
      </ComponentExample>

      <ComponentExample id="account-menu" title="Account menu" :snippet="avatarAccountMenu">
        <template #caption>
          An avatar as the menu trigger, with a submenu of accounts to switch between. The trigger
          has an <code class="inline-code">aria-label</code> and the images an empty
          <code class="inline-code">alt</code>, so the name is announced once.
        </template>
        <AvatarAccountMenu />
      </ComponentExample>

      <ComponentExample id="lazy-loading" title="Lazy loading" :snippet="avatarLazy">
        <template #caption>
          With <code class="inline-code">keep-mounted</code> the image loads in place instead of
          off-screen, so <code class="inline-code">loading="lazy"</code> works in long lists. Hide
          it with <code class="inline-code">data-loading</code> and
          <code class="inline-code">data-error</code> until it has loaded.
        </template>
        <AvatarLazy />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="avatarInDialog">
        <template #caption>
          A member list in a dialog, with a menu on each row. Removing someone raises a toast above
          the modal dialog, and its Undo button stays usable while the dialog is open.
        </template>
        <AvatarInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Avatar" :parts="avatarApi" />
    </section>
  </DocPage>
</template>
