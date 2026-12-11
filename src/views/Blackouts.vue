<template>
  <div class="blackouts">
    <blackout-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import BlackoutList from '@/components/BlackoutList.vue'

@Options({
  components: {
    BlackoutList
  }
})
export default class Blackouts extends Vue {}
</script>
