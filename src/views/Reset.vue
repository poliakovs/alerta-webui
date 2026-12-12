<template>
  <user-reset />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserReset from '@/components/auth/UserReset.vue'

export default defineComponent({
  name: 'Reset',
  components: {
    UserReset
  }
})
</script>
