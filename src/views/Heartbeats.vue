<template>
  <div class="heartbeats">
    <heartbeat-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import HeartbeatList from '@/components/HeartbeatList.vue'

@Options({
  components: {
    HeartbeatList
  }
})
export default class Heartbeats extends Vue {}
</script>
