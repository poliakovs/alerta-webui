<template>
  <user-forgot />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserForgot from '@/components/auth/UserForgot.vue'

@Options({
  components: {
    UserForgot
  }
})
export default class Forgot extends Vue {}
</script>
