<template>
  <user-signup />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserSignup from '@/components/auth/UserSignup.vue'

@Options({
  components: {
    UserSignup
  }
})
export default class Signup extends Vue {}
</script>
