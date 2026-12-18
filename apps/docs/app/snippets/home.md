```sh install
pnpm add @owuzan/vue-base
```

```vue usage
<Select.Root v-model="region">
  <Select.Trigger class="trigger">
    <Select.Value placeholder="Region" />
  </Select.Trigger>
  <Select.Portal>
    <Select.Positioner>
      <Select.Popup class="popup">
        <Select.Item v-for="r in regions" :key="r" :value="r" class="item">
          <Select.ItemText>{{ r }}</Select.ItemText>
        </Select.Item>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
</Select.Root>
```

```css styles
.item[data-highlighted] {
  background: var(--tint);
}

.popup {
  min-width: var(--anchor-width);
  transform-origin: var(--transform-origin);
}

.popup[data-starting-style] {
  opacity: 0;
  scale: 0.96;
}
```
