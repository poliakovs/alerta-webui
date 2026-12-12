<template>
  <div class="groups">
    <group-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import GroupList from '@/components/GroupList.vue'

export default defineComponent({
  name: 'Groups',
  components: {
    GroupList
  }
})
</script>
