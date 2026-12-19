<script setup lang="ts">
import { defineComponent, h, ref } from 'vue'
import { Toast } from 'base-vui-core'

const toastManager = Toast.createToastManager()
const anchoredManager = Toast.createToastManager()
const copyButton = ref<HTMLElement>()
let counter = 0

const StackedToasts = defineComponent({
  setup() {
    const { toasts } = Toast.useToastManager()
    return () =>
      toasts.value.map((toast) =>
        h(
          Toast.Root,
          { key: toast.id, toast, class: 'td-toast' },
          {
            default: () =>
              h(Toast.Content, { class: 'td-toast-content' }, () => [
                h(Toast.Title, { class: 'td-toast-title' }),
                toast.updateKey
                  ? h('span', { class: 'td-badge' }, `updated ×${toast.updateKey}`)
                  : null,
                h(Toast.Description, { class: 'td-toast-description' }),
                h('div', { class: 'td-toast-buttons' }, [
                  h(Toast.Action, { class: 'td-btn td-small' }),
                  h(Toast.Close, { class: 'td-btn td-small', 'aria-label': 'Close' }, () => '×'),
                ]),
              ]),
          },
        ),
      )
  },
})

const AnchoredToasts = defineComponent({
  setup() {
    const { toasts } = Toast.useToastManager()
    return () =>
      toasts.value.map((toast) =>
        h(
          Toast.Positioner,
          { key: toast.id, toast, sideOffset: 8, class: 'td-anchored-positioner' },
          () =>
            h(Toast.Root, { toast, class: 'td-anchored-toast' }, () => [
              h(Toast.Arrow, { class: 'td-anchored-arrow' }),
              h(Toast.Description),
            ]),
        ),
      )
  },
})

function addDefault() {
  counter++
  toastManager.add({ title: `Toast ${counter}`, description: 'Hover to pause and expand.' })
}

function addTyped(type: 'success' | 'error') {
  toastManager.add({
    title: type === 'success' ? 'Saved' : 'Something went wrong',
    description: type === 'success' ? 'Your changes are stored.' : 'Please try again.',
    type,
  })
}

function addUrgent() {
  toastManager.add({ title: 'Connection lost', priority: 'high', timeout: 0 })
}

function addWithAction() {
  const id = toastManager.add({
    title: 'Message archived',
    actionProps: { children: 'Undo', onClick: () => toastManager.close(id) },
  })
}

function addRich() {
  toastManager.add({
    title: () => h('span', ['Rich ', h('em', 'title')]),
    description: h('span', ['Rendered from a ', h('code', 'VNode'), '.']),
  })
}

let saves = 0
function addDeduplicated() {
  saves++
  toastManager.add({ id: 'dedupe', title: 'Draft saved', description: `Saved ${saves} times` })
}

function addPromise() {
  toastManager
    .promise(
      new Promise<string>((resolve, reject) =>
        setTimeout(
          () => (Math.random() > 0.3 ? resolve('42 rows') : reject(new Error('Timeout'))),
          1500,
        ),
      ),
      {
        loading: 'Loading data…',
        success: (rows) => ({ title: 'Loaded', description: rows }),
        error: (err) => ({ title: 'Failed', description: (err as Error).message }),
      },
    )
    .catch(() => {})
}

function addUpdatable() {
  const id = toastManager.add({ title: 'Uploading', description: '0%', timeout: 0 })
  let progress = 0
  const interval = setInterval(() => {
    progress += 25
    toastManager.update(id, { description: `${progress}%` })
    if (progress >= 100) {
      clearInterval(interval)
      toastManager.update(id, { title: 'Uploaded', type: 'success', timeout: 3000 })
    }
  }, 500)
}

function copy() {
  anchoredManager.add({
    description: 'Copied!',
    timeout: 1500,
    positionerProps: { anchor: copyButton.value, class: 'td-anchored-from-props' },
  })
}
</script>

<template>
  <section class="demo-section">
    <h3>Stacked toasts (press F6 to focus them)</h3>
    <div class="demo-row">
      <button class="td-btn" @click="addDefault">Default</button>
      <button class="td-btn" @click="addTyped('success')">Success</button>
      <button class="td-btn" @click="addTyped('error')">Error</button>
      <button class="td-btn" @click="addUrgent">High priority</button>
      <button class="td-btn" @click="addWithAction">With action</button>
      <button class="td-btn" @click="addPromise">Promise</button>
      <button class="td-btn" @click="addUpdatable">Update progress</button>
      <button class="td-btn" @click="addRich">Rich content</button>
      <button class="td-btn" @click="addDeduplicated">Deduplicated</button>
      <button class="td-btn" @click="toastManager.close()">Close all</button>
    </div>
    <Toast.Provider :toast-manager="toastManager" :limit="3">
      <Toast.Portal>
        <Toast.Viewport class="td-viewport">
          <StackedToasts />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  </section>

  <section class="demo-section">
    <h3>Anchored</h3>
    <div class="demo-row">
      <button ref="copyButton" class="td-btn" @click="copy">Copy</button>
    </div>
    <Toast.Provider :toast-manager="anchoredManager">
      <Toast.Portal>
        <Toast.Viewport>
          <AnchoredToasts />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  </section>
</template>

<style>
.td-btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.td-btn.td-small {
  height: 26px;
  padding: 0 8px;
}
.td-btn:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.td-viewport {
  --gap: 10px;
  position: fixed;
  right: 20px;
  bottom: 20px;
  width: 320px;
  outline: none;
  z-index: 10;
}
.td-toast {
  --scale: calc(max(0, 1 - (var(--toast-index) * 0.06)));
  --shrink: calc(1 - var(--scale));
  --height: var(--toast-frontmost-height, var(--toast-height));
  --offset-y: calc(
    var(--toast-offset-y) * -1 + (var(--toast-index) * var(--gap) * -1) +
      var(--toast-swipe-movement-y)
  );
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  height: var(--height);
  padding: 12px 14px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.08);
  transform: translateX(var(--toast-swipe-movement-x))
    translateY(calc(var(--toast-swipe-movement-y) - var(--toast-index) * var(--gap) * 1.2))
    scale(var(--scale));
  transform-origin: bottom center;
  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.4s,
    height 0.2s;
  z-index: calc(1000 - var(--toast-index));
  user-select: none;
}
.td-toast::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: calc(var(--gap) + 1px);
}
.td-toast[data-expanded] {
  height: var(--toast-height);
  transform: translateX(var(--toast-swipe-movement-x)) translateY(var(--offset-y));
}
.td-toast[data-swiping] {
  transition: none;
}
.td-toast[data-limited] {
  opacity: 0;
  pointer-events: none;
}
.td-toast[data-starting-style],
.td-toast[data-ending-style] {
  opacity: 0;
  transform: translateY(150%);
}
.td-toast[data-ending-style][data-swipe-direction='right'] {
  transform: translateX(120%) translateY(var(--offset-y));
}
.td-toast[data-ending-style][data-swipe-direction='down'] {
  transform: translateY(150%);
}
.td-toast[data-type='success'] {
  border-color: #16a34a;
  background: #f0fdf4;
}
.td-toast[data-type='error'] {
  border-color: #dc2626;
  background: #fef2f2;
}
.td-toast[data-type='loading'] {
  border-color: #a3a3a3;
  background: #fafafa;
}
.td-toast-content {
  transition: opacity 0.25s;
}
.td-toast-content[data-behind]:not([data-expanded]) {
  opacity: 0;
}
.td-toast-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.td-toast-description {
  margin: 4px 0 0;
  font-size: 13px;
  color: #525252;
}
.td-badge {
  margin-left: 6px;
  font-size: 11px;
  color: #737373;
}
.td-toast-buttons {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
}
.td-anchored-toast {
  padding: 6px 10px;
  border-radius: 6px;
  background: #171717;
  color: #fff;
  font-size: 13px;
  transition:
    opacity 0.15s,
    transform 0.15s;
  transform-origin: var(--transform-origin);
}
.td-anchored-toast[data-starting-style],
.td-anchored-toast[data-ending-style] {
  opacity: 0;
  transform: scale(0.9);
}
.td-anchored-arrow {
  width: 10px;
  height: 10px;
  background: #171717;
  transform: rotate(45deg);
}
.td-anchored-arrow[data-side='top'] {
  bottom: -5px;
}
.td-anchored-arrow[data-side='bottom'] {
  top: -5px;
}
</style>
