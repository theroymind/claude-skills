<script setup lang="ts">
import { computed, reactive } from "vue";
import Button from "./Button.vue";
import { clip, recordings, type Recording } from "./clips";

const starts = reactive<Partial<Record<Recording, number>>>({});
const cuts = computed(() => recordings.map(name => clip(name, starts[name] ?? 0)));

function change(name: Recording, start: number) {
  starts[name] = start;
}
</script>

<template>
  <h1>Field recordings</h1>
  <section v-for="cut in cuts" :key="cut.recording">
    <p>{{ cut.recording }} · Start {{ cut.start }} s · Length {{ cut.seconds }} s · {{ cut.short ? "Short" : "Ready" }}</p>
    <Button :label="'Trim ' + cut.recording" :disabled="cut.seconds === 1" @click="change(cut.recording, cut.start + 1)" />
    <Button :label="'Reset ' + cut.recording" @click="change(cut.recording, 0)" />
    <Button :label="'Export ' + cut.recording" :disabled="!cut.eligible" @click="cut.send" />
  </section>
</template>
