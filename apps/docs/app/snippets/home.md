```vue usage
<Switch.Root v-model:checked="sound" class="switch">
  <Switch.Thumb class="thumb" />
</Switch.Root>
```

```css styles
.switch[data-checked] {
  background: var(--brand);
}

.thumb[data-checked] {
  translate: 12px 0;
}
```
