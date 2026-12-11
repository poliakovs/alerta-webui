<template>
  <user-logout />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserLogout from '@/components/auth/UserLogout.vue'

@Options({
  components: {
    UserLogout
  }
})
export default class Logout extends Vue {}
</script>
