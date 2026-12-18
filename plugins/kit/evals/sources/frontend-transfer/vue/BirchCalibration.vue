<script setup lang="ts">
import Button from "./Button.vue";
import type { useBirchStation } from "./useBirchStation";

defineProps<{ station: ReturnType<typeof useBirchStation>; label: string }>();
</script>

<template>
  <div>
    <span>Birch calibration · {{ station.calibrated ? "Ready" : "Required" }}</span>
    <Button :label="label" :aria-pressed="station.calibrated" @click="station.toggleCalibration" />
  </div>
</template>
