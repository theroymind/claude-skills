<script setup lang="ts">
import Button from "./Button.vue";
import LoomStation from "./LoomStation.vue";
import { useStation } from "./useStation";

const birch = useStation("Birch", "wool");
const ash = useStation("Ash", "wool");
const elm = useStation("Elm", "linen");
</script>

<template>
  <h1>Weaving studio</h1>
  <div>
    <Button label="Order Birch" @click="birch.order" />
    <Button label="Order Ash" @click="ash.order" />
    <Button label="Order Elm" @click="elm.order" />
  </div>
  <LoomStation :station="birch" />
  <LoomStation :station="ash" />
  <LoomStation :station="elm" />
</template>
