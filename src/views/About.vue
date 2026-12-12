<template>
  <div class="about">
    <manifest />
    <status />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import Manifest from '@/components/Manifest.vue'
import Status from '@/components/Status.vue'

export default defineComponent({
  name: 'About',
  components: {
    Manifest,
    Status
  }
})
</script>
