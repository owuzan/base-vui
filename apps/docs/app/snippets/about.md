```vue api
<template>
  <Select.Root v-model="fruit" @open-change="onOpenChange">
    <Select.Trigger as-child>
      <MyButton>Pick a fruit</MyButton>
    </Select.Trigger>
    ...
  </Select.Root>
</template>
```
