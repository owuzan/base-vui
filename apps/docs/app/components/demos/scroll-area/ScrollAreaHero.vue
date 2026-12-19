<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'
</script>

<template>
  <ScrollArea.Root class="scroll-area scroll-area-card">
    <ScrollArea.Viewport class="scroll-area-viewport" aria-label="Incident summary">
      <ScrollArea.Content class="scroll-area-prose">
        <h4>API latency on December 4</h4>
        <p>
          Between 14:02 and 14:47 UTC, requests to the public API in the EU West region took up to
          eight seconds to respond. About 6% of requests timed out before reaching a server.
        </p>
        <p>
          A configuration change lowered the connection pool of the primary database from 400 to 40
          connections. Traffic stayed within normal limits, but requests queued for a free
          connection instead of failing fast.
        </p>
        <p>
          The on-call engineer rolled the change back at 14:39. Queues drained within eight minutes
          and latency returned to its usual 120 ms at the 95th percentile.
        </p>
        <p>
          Pool sizes are now validated against the replica count before a deploy, and an alert fires
          when the queue for connections grows for more than a minute.
        </p>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
  </ScrollArea.Root>
</template>
