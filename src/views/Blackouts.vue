<template>
  <div class="blackouts">
    <blackout-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import BlackoutList from '@/components/BlackoutList.vue'

export default defineComponent({
  name: 'Blackouts',
  components: {
    BlackoutList
  }
})
</script>
