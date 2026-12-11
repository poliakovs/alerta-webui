<template>
  <div class="perms">
    <perm-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import PermList from '@/components/PermList.vue'

@Options({
  components: {
    PermList
  }
})
export default class Perms extends Vue {}
</script>
