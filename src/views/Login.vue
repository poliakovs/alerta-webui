<template>
  <user-login />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserLogin from '@/components/auth/UserLogin.vue'

export default defineComponent({
  name: 'Login',
  components: {
    UserLogin
  }
})
</script>
