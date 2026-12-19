<script setup lang="ts">
import { Meter, PreviewCard } from 'base-vui'

const regions = [
  { code: 'fra1', city: 'Frankfurt', latency: '12 ms' },
  { code: 'iad1', city: 'Washington, D.C.', latency: '84 ms' },
  { code: 'hnd1', city: 'Tokyo', latency: '231 ms' },
]
</script>

<template>
  <PreviewCard.Root v-slot="{ payload }">
    <p class="preview-card-text">
      Traffic flows through the
      <PreviewCard.Trigger class="preview-card-link" href="#edge-network" payload="edge"
        >edge network</PreviewCard.Trigger
      >,
      <PreviewCard.Trigger class="preview-card-link" href="#cache" payload="cache"
        >cache</PreviewCard.Trigger
      >
      and
      <PreviewCard.Trigger class="preview-card-link" href="#regions" payload="regions"
        >regions</PreviewCard.Trigger
      >.
    </p>
    <PreviewCard.Portal>
      <PreviewCard.Positioner class="positioner preview-card-animated-positioner" :side-offset="8">
        <PreviewCard.Popup class="popup preview-card-popup preview-card-animated-popup">
          <PreviewCard.Arrow class="preview-card-arrow preview-card-animated-arrow" />
          <PreviewCard.Viewport class="preview-card-viewport">
            <div v-if="payload === 'edge'" class="preview-card-panel">
              <span class="preview-card-title">Edge network</span>
              <p class="preview-card-summary">
                119 points of presence terminate TLS close to the visitor.
              </p>
            </div>
            <div v-else-if="payload === 'cache'" class="preview-card-panel">
              <span class="preview-card-title">Cache</span>
              <p class="preview-card-summary">
                Responses with a <code class="inline-code">Cache-Control</code> header are stored at
                the edge and revalidated in the background, so most visitors never wait on your
                servers. Purge a path from the dashboard or the CLI.
              </p>
              <Meter.Root :value="94" class="preview-card-meter">
                <Meter.Label class="preview-card-subtle">Hit rate, last 24 hours</Meter.Label>
                <Meter.Value class="preview-card-meter-value" />
                <Meter.Track class="preview-card-meter-track">
                  <Meter.Indicator class="preview-card-meter-fill" />
                </Meter.Track>
              </Meter.Root>
            </div>
            <div v-else class="preview-card-panel">
              <span class="preview-card-title">Regions</span>
              <dl class="preview-card-details">
                <template v-for="region in regions" :key="region.code">
                  <dt>
                    <code class="inline-code">{{ region.code }}</code>
                    {{ region.city }}
                  </dt>
                  <dd>{{ region.latency }}</dd>
                </template>
              </dl>
            </div>
          </PreviewCard.Viewport>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>
</template>
