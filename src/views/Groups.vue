<template>
  <div class="groups">
    <group-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import GroupList from '@/components/GroupList.vue'

@Options({
  components: {
    GroupList
  }
})
export default class Groups extends Vue {}
</script>
