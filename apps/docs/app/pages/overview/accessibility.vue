<script setup lang="ts">
import snippets from '~/snippets/accessibility.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'keyboard-navigation', label: 'Keyboard navigation' },
  { id: 'focus-management', label: 'Focus management' },
  { id: 'labels-and-descriptions', label: 'Labels and descriptions' },
  { id: 'form-errors', label: 'Form errors' },
  { id: 'what-you-own', label: 'What you own' },
  { id: 'how-it-is-tested', label: 'How it is tested' },
]
</script>

<template>
  <DocPage :toc="toc">
    <div class="prose">
      <p>
        Every component follows the
        <a href="https://www.w3.org/WAI/ARIA/apg/" target="_blank" rel="noopener noreferrer"
          >WAI-ARIA Authoring Practices</a
        >
        and matches Base UI's behavior: roles, states, keyboard support and focus handling are built
        in. Because {{ site.name }}
        ships no styles, the parts of accessibility that depend on how things look are yours.
      </p>

      <DocHeading id="keyboard-navigation">Keyboard navigation</DocHeading>
      <p>Composite widgets are a single Tab stop. Inside them, the keyboard does the work:</p>
      <ul>
        <li>
          <strong>Arrow keys</strong> move between items in Menu, Menubar, Navigation Menu, Radio
          Group, Select, Tabs, Toggle Group and Toolbar, with a roving <code>tabindex</code> so Tab
          leaves the widget. <strong>Home</strong> and <strong>End</strong> jump to the first and
          last item, and disabled items are skipped.
        </li>
        <li>
          <strong>Typeahead</strong>: typing a few characters in a Menu, Select or Listbox moves the
          highlight to the first item whose label starts with them.
        </li>
        <li>
          Combobox and Autocomplete keep focus in the input while the arrow keys move the highlight,
          through <code>aria-activedescendant</code>.
        </li>
        <li>
          Slider thumbs and Number Field respond to the arrow keys, <strong>Page Up</strong> and
          <strong>Page Down</strong> for larger steps, and <strong>Home</strong> /
          <strong>End</strong> for the minimum and maximum.
        </li>
        <li>
          <strong>Escape</strong> closes the topmost open layer only: a Select open inside a Dialog
          closes first, and the dialog stays open until the next Escape.
        </li>
      </ul>
      <p>
        Accordion triggers are plain buttons that Tab moves between, as in Base UI; arrow keys do
        not move focus there.
      </p>
      <p>
        For right-to-left languages, wrap the app in
        <NuxtLink to="/utilities/direction-provider">Direction Provider</NuxtLink>. Horizontal arrow
        keys in tabs, toolbars, menus and sliders flip to match, and popups position themselves for
        the direction. Set the HTML <code>dir</code> attribute as well, since the provider does not
        change layout.
      </p>
      <CodeBlock :snippet="snippets.direction!" />

      <DocHeading id="focus-management">Focus management</DocHeading>
      <p>
        A modal Dialog, Alert Dialog or Drawer moves focus into the popup when it opens, keeps Tab
        inside it, and hides the rest of the page from assistive technology. When it closes, focus
        returns to the element that opened it. Popovers, menus and selects move focus into their
        popup and back to the trigger the same way. Nested layers hand focus back to their parent,
        not to the page.
      </p>
      <p>
        The popup parts of Dialog, Alert Dialog, Drawer, Popover, Menu, Select and Combobox accept
        <code>initial-focus</code> and <code>final-focus</code> to change either end: pass an
        element, a function that returns one, or <code>false</code> to leave focus where it is.
      </p>
      <CodeBlock :snippet="snippets.dialog!" />

      <DocHeading id="labels-and-descriptions">Labels and descriptions</DocHeading>
      <p>
        Parts wire their ARIA relationships for you. <code>Dialog.Title</code> and
        <code>Dialog.Description</code> label and describe the popup.
        <code>Field.Label</code> labels the control in its <code>Field.Root</code>, and
        <code>Field.Description</code> and any visible <code>Field.Error</code> are added to the
        control's <code>aria-describedby</code>. Ids are generated with <code>useId()</code>, so
        they match between server and client.
      </p>
      <CodeBlock :snippet="snippets.field!" />
      <p>
        What the library cannot know is the text. A button that only holds an icon needs an
        <code>aria-label</code>, and so does any control without a visible label. Mark decorative
        icons <code>aria-hidden</code>.
      </p>
      <CodeBlock :snippet="snippets['icon-button']!" />

      <DocHeading id="form-errors">Form errors</DocHeading>
      <p>
        When a field fails validation, its control gets <code>aria-invalid="true"</code> and
        <code>data-invalid</code>, and the matching <code>Field.Error</code> renders and joins the
        control's description, so screen readers announce it with the field. On submit,
        <NuxtLink to="/components/form">Form</NuxtLink> moves focus to the first invalid field.
        Errors returned by your server are shown the same way through the <code>errors</code> prop
        of <code>Form</code>.
      </p>
      <p>
        Toasts are announced through a polite live region; high-priority toasts use
        <code>role="alert"</code>.
      </p>

      <DocHeading id="what-you-own">What you own</DocHeading>
      <p>
        Headless components give you behavior and semantics, not appearance. These are part of your
        design:
      </p>
      <ul>
        <li>
          <strong>Color contrast.</strong> Text, icons, borders of inputs and the highlighted item
          in a list all need enough contrast against their background, in every theme you ship.
        </li>
        <li>
          <strong>Focus indicators.</strong> Style <code>:focus-visible</code> on every focusable
          part, and <code>data-highlighted</code> on items that are highlighted while focus stays
          elsewhere, such as Combobox options.
        </li>
        <li>
          <strong>Target size and motion.</strong> Keep controls large enough to tap, and respect
          <code>prefers-reduced-motion</code> in your transitions.
        </li>
        <li>
          <strong>Content.</strong> Labels, error messages and dialog titles that make sense when
          read on their own.
        </li>
      </ul>
      <CodeBlock :snippet="snippets.focus!" />

      <DocHeading id="how-it-is-tested">How it is tested</DocHeading>
      <p>
        Every component has Vitest tests that run in a real Chromium browser and check roles, ARIA
        attributes, keyboard interaction, focus movement and data attributes. Playwright end-to-end
        tests drive each demo in Chromium, Firefox and mobile WebKit with touch input, and the
        prerendered pages of this site are hydrated in Playwright with no console errors allowed.
        The tests live next to each component in the
        <a :href="site.github" target="_blank" rel="noopener noreferrer">repository</a>.
      </p>
      <p>
        Automated tests catch regressions, not every barrier. Try your own screens with a keyboard
        and a screen reader, especially after styling them.
      </p>
    </div>
  </DocPage>
</template>
