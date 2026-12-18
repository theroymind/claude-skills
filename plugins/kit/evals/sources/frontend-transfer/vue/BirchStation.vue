<script setup lang="ts">
import Button from "./Button.vue";
import { useStation } from "./useStation";

const station = useStation("Birch", "wool");
</script>

<template>
  <section>
    <Button label="Order Birch" @click="station.order" />
    <p aria-live="polite">Birch · {{ station.metres }} m · Skeins {{ station.skeins }}</p>
    <Button label="Add Birch" @click="station.add" />
  </section>
</template>
