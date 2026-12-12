<template>
  <user-forgot />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserForgot from '@/components/auth/UserForgot.vue'

export default defineComponent({
  name: 'Forgot',
  components: {
    UserForgot
  }
})
</script>
