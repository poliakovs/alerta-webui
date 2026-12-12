<template>
  <user-confirm />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserConfirm from '@/components/auth/UserConfirm.vue'

export default defineComponent({
  name: 'Confirm',
  components: {
    UserConfirm
  }
})
</script>
