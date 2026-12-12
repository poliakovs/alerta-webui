<template>
  <user-logout />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import UserLogout from '@/components/auth/UserLogout.vue'

export default defineComponent({
  name: 'Logout',
  components: {
    UserLogout
  }
})
</script>
