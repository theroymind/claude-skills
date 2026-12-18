<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "./Button.vue";
import { clip, type Recording } from "./clips";

const props = defineProps<{ name: Recording }>();
const start = ref(0);
const cut = computed(() => clip(props.name, start.value));
</script>

<template>
  <article>
    <div>{{ name }} · Start {{ start }} s · Length {{ cut.seconds }} s · {{ cut.short ? "Short" : "Ready" }}</div>
    <Button :label="'Trim ' + name" :disabled="cut.seconds === 1" @click="start++" />
    <Button :label="'Reset ' + name" @click="start = 0" />
    <Button :label="'Export ' + name" :disabled="!cut.eligible" @click="cut.send" />
  </article>
</template>
