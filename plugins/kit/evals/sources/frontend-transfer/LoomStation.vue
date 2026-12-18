<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "./Button.vue";

type Yarn = "wool" | "linen";
const props = defineProps<{ loom: string; yarn: Yarn }>();

function skeinsFor(yarn: Yarn, metres: number) {
  if (yarn === "wool") return Math.ceil(metres / 2);
  return metres;
}

const metres = ref(1);
const skeins = computed(() => skeinsFor(props.yarn, metres.value));
const isPending = ref(false);
const hasFailed = ref(false);

function addMetre() {
  metres.value++;
}

async function order() {
  if (isPending.value) return;
  isPending.value = true;
  hasFailed.value = false;
  try {
    const response = await fetch("/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loom: props.loom, metres: metres.value, skeins: skeins.value }),
    });
    hasFailed.value = !response.ok;
  } catch {
    hasFailed.value = true;
  } finally {
    isPending.value = false;
  }
}
</script>

<template>
  <section>
    <p aria-live="polite">{{ loom }} · {{ metres }} m · Skeins {{ skeins }}</p>
    <Button :label="`Add ${loom}`" @click="addMetre" />
    <Button :label="`Order ${loom}`" :disabled="isPending" @click="order" />
    <p v-if="hasFailed" role="alert">Order failed. Try again.</p>
  </section>
</template>
