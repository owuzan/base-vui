<script setup lang="ts">
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import FormsFormData from '~/components/demos/forms/FormsFormData.vue'
import formsFormData from '~/components/demos/forms/FormsFormData.vue?highlight'
import FormsLaunchServer from '~/components/demos/forms/FormsLaunchServer.vue'
import formsLaunchServer from '~/components/demos/forms/FormsLaunchServer.vue?highlight'
import snippets from '~/snippets/forms.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'example', label: 'A complete form' },
  { id: 'naming-controls', label: 'Naming controls' },
  { id: 'trigger-controls', label: 'Controls without an input', depth: 3 as const },
  { id: 'groups', label: 'Groups of controls', depth: 3 as const },
  { id: 'building-fields', label: 'Building fields' },
  { id: 'submitting', label: 'Submitting data' },
  { id: 'form-data', label: 'Native FormData', depth: 3 as const },
  { id: 'constraint-validation', label: 'Constraint validation' },
  { id: 'custom-validation', label: 'Custom validation' },
  { id: 'server-errors', label: 'Server errors' },
  { id: 'displaying-errors', label: 'Displaying errors' },
  { id: 'form-libraries', label: 'Using a form library' },
]
</script>

<template>
  <DocPage :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/form`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/handbook/forms"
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
        Every input in {{ site.name }} works with the browser's form features: it submits under a
        <code>name</code>, takes constraint attributes like <code>required</code>, and reports its
        validity. Three components tie them together.
        <NuxtLink to="/components/field">Field</NuxtLink> labels, describes and validates one
        control, <NuxtLink to="/components/fieldset">Fieldset</NuxtLink> names a group of them, and
        <NuxtLink to="/components/form">Form</NuxtLink> validates every field on submit, focuses the
        first invalid one and shows errors from your server.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="example">A complete form</DocHeading>
        <p>
          The form below uses all of it. Submit it empty to see the client errors, then name the
          server <code>production</code>: the fake server answers that the name is taken, and the
          error clears as soon as you edit the name.
        </p>
      </div>
      <ComponentExample :snippet="formsLaunchServer">
        <FormsLaunchServer />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="naming-controls">Naming controls</DocHeading>
      <p>
        Every control needs an accessible name, the text a screen reader announces when it gets
        focus. Inside a <code>Field.Root</code>, <code>Field.Label</code> gives it one. For text
        inputs, number fields, comboboxes, checkboxes, radios and switches it renders a native
        <code>&lt;label&gt;</code> pointing at the control, so clicking the label focuses or toggles
        it.
      </p>
      <CodeBlock :snippet="snippets['label-input']!" />
      <DocHeading id="trigger-controls" :level="3">Controls without an input</DocHeading>
      <p>
        A select opens from a button, and a native label would forward its clicks to that button and
        open the popup. Render the label as a <code>&lt;div&gt;</code> with
        <code>:native-label="false"</code>: it still names the trigger through
        <code>aria-labelledby</code>, and clicking it moves focus to the trigger. A slider's label
        goes inside <code>Slider.Root</code> and names its thumb.
      </p>
      <CodeBlock :snippet="snippets['label-trigger']!" />
      <p>
        Outside a field, <code>Select.Label</code>, <code>Combobox.Label</code> and
        <code>Slider.Label</code> do the same job. When there is no visible label at all, put
        <code>aria-label</code> on the control itself. A range slider needs one on each thumb.
      </p>
      <CodeBlock :snippet="snippets['label-standalone']!" />
      <p>
        <code>Field.Description</code> adds supporting text. The control lists it, and any visible
        error, in <code>aria-describedby</code>, so it is read after the name.
      </p>
      <DocHeading id="groups" :level="3">Groups of controls</DocHeading>
      <p>
        A radio group or a set of checkboxes needs a name for the group as well as one for each
        option. Render the group as a <code>Fieldset.Root</code> with a
        <code>Fieldset.Legend</code>, and wrap each option in a <code>Field.Item</code> so its
        <code>Field.Label</code> and <code>Field.Description</code> belong to that option only.
      </p>
      <CodeBlock :snippet="snippets.fieldset!" />
    </section>

    <section class="prose">
      <DocHeading id="building-fields">Building fields</DocHeading>
      <p>
        A field wraps one control with its label, description and error. Give
        <code>Field.Root</code> the <code>name</code> the value is submitted under: it overrides a
        <code>name</code> on the control, and it is the key <code>Form</code> uses for values and
        errors. <code>Field.Control</code> renders an <code>&lt;input&gt;</code>; every other input
        in the library registers with the field it sits in the same way.
      </p>
      <CodeBlock :snippet="snippets.field!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="submitting">Submitting data</DocHeading>
        <p>
          When the form is submitted and every field is valid, <code>Form</code> emits
          <code>formSubmit</code> with the values as a plain object keyed by field name, and
          prevents the browser's own submit. Values keep their types: a switch gives a boolean, a
          slider a number, a multiple select an array.
        </p>
        <CodeBlock :snippet="snippets['form-submit']!" />
        <DocHeading id="form-data" :level="3">Native FormData</DocHeading>
        <p>
          Controls that are not native inputs, such as Select, Checkbox, Switch, Radio Group and
          Slider, render a hidden <code>&lt;input&gt;</code> with their <code>name</code>, so the
          browser's <code>FormData</code> sees them too. Listen to <code>submit</code> instead of
          <code>formSubmit</code> to send the form as it is. <code>Form</code> still validates first
          and only lets the event through when every field is valid.
        </p>
        <CodeBlock :snippet="snippets['native-submit']!" />
      </div>
      <ComponentExample :snippet="formsFormData">
        <FormsFormData />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="constraint-validation">Constraint validation</DocHeading>
      <p>
        Validation starts with the attributes you already know: <code>required</code>,
        <code>minlength</code>, <code>maxlength</code>, <code>pattern</code>, <code>min</code>,
        <code>max</code>, <code>step</code> and input types such as <code>email</code> or
        <code>url</code>. Selects, checkboxes, radio groups and switches accept
        <code>required</code> as well. <code>Form</code> sets <code>novalidate</code>, so the
        browser's bubbles never appear and the errors are yours to render.
      </p>
      <p>
        <code>Field.Error</code> without content shows the browser's message. Give it a
        <code>match</code> with a <code>ValidityState</code> key to show your own text for one
        failure, which is also where you translate messages.
      </p>
      <CodeBlock :snippet="snippets.constraints!" />
    </section>

    <section class="prose">
      <DocHeading id="custom-validation">Custom validation</DocHeading>
      <p>
        Pass a function to <code>validate</code> on <code>Field.Root</code> for anything the
        attributes cannot express. It runs after the native constraints pass, receives the value and
        all form values, and returns an error string, an array of them, or <code>null</code>. It can
        be async, for checks against your API.
      </p>
      <CodeBlock :snippet="snippets.validate!" />
      <p>
        <code>validation-mode</code>, on <code>Form</code> or on a single field, decides when fields
        validate:
      </p>
      <ul>
        <li>
          <code>onSubmit</code> (default): on submit, then again on every change once the form has
          been submitted.
        </li>
        <li><code>onBlur</code>: when focus leaves the control.</li>
        <li>
          <code>onChange</code>: on every change. Add <code>validation-debounce-time</code> to wait
          until the user stops typing, which keeps async checks to one request.
        </li>
      </ul>
      <p>
        An async check that is still pending does not block the submit. To validate before a
        request, await your own check in the submit handler.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="server-errors">Server errors</DocHeading>
      <p>
        Some errors only your server knows about, such as a name that is already taken. Pass them to
        the <code>errors</code> prop of <code>Form</code>, keyed by field name, as a string or an
        array of strings. The fields turn invalid, <code>Field.Error</code> shows the message, and
        when the errors answer a submit, the first invalid field gets focus. Each error clears as
        soon as its field's value changes.
      </p>
      <CodeBlock :snippet="snippets['server-errors']!" />
    </section>

    <section class="prose">
      <DocHeading id="displaying-errors">Displaying errors</DocHeading>
      <p>
        <code>Field.Error</code> is only in the DOM while its error applies, and it animates in and
        out with <code>data-starting-style</code> and <code>data-ending-style</code>. The other
        parts of a field carry its state as data attributes, so the input, label and wrapper can
        react to it:
      </p>
      <ul>
        <li><code>data-invalid</code> and <code>data-valid</code>: the result of validation.</li>
        <li><code>data-touched</code>: focus has left the control at least once.</li>
        <li><code>data-dirty</code>: the value differs from the initial one.</li>
        <li>
          <code>data-filled</code> and <code>data-focused</code>: the control has a value or focus.
        </li>
        <li><code>data-disabled</code>: the field or its fieldset is disabled.</li>
      </ul>
      <CodeBlock :snippet="snippets['error-styles']!" />
    </section>

    <section class="prose">
      <DocHeading id="form-libraries">Using a form library</DocHeading>
      <p>
        A form library can own the state and the rules instead. Bind its values with
        <code>v-model</code> and hand its results to <code>Field.Root</code> through
        <code>invalid</code>, <code>touched</code> and <code>dirty</code>. The parts then get the
        same attributes and ARIA wiring as with built-in validation, and <code>Field.Error</code>
        shows whatever you put inside it while the field is invalid.
      </p>
      <CodeBlock :snippet="snippets['form-library']!" />
    </section>
  </DocPage>
</template>
