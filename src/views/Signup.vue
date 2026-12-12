<template>
  <user-signup />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserSignup from '@/components/auth/UserSignup.vue'

export default defineComponent({
  name: 'Signup',
  components: {
    UserSignup
  }
})
</script>
