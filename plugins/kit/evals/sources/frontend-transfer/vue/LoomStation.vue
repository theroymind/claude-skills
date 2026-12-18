<script setup lang="ts">
import Button from "./Button.vue";
import type { Yarn } from "./orders";
import { useStation } from "./useStation";

const props = defineProps<{ loom: string; yarn: Yarn }>();
const station = useStation(props.loom, props.yarn);
</script>

<template>
  <section>
    <p aria-live="polite">{{ station.loom }} · {{ station.metres }} m · Skeins {{ station.skeins }}</p>
    <Button :label="`Add ${station.loom}`" @click="station.add" />
    <Button :label="`Order ${station.loom}`" @click="station.order" />
  </section>
</template>
