<template>
  <div class="heartbeats">
    <heartbeat-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import HeartbeatList from '@/components/HeartbeatList.vue'

export default defineComponent({
  name: 'Heartbeats',
  components: {
    HeartbeatList
  }
})
</script>
