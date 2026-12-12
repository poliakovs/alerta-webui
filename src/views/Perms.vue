<template>
  <div class="perms">
    <perm-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import PermList from '@/components/PermList.vue'

export default defineComponent({
  name: 'Perms',
  components: {
    PermList
  }
})
</script>
