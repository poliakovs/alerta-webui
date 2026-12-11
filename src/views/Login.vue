<template>
  <user-login />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserLogin from '@/components/auth/UserLogin.vue'

@Options({
  components: {
    UserLogin
  }
})
export default class Login extends Vue {}
</script>
