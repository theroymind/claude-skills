<script setup lang="ts">
import { recordings } from "./clips";
import ClipEditor from "./ClipEditor.vue";
</script>

<template>
  <h1>Field recordings</h1>
  <ClipEditor v-for="name in recordings" :key="name" :name="name" />
</template>
