<template>
  <user-confirm />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserConfirm from '@/components/auth/UserConfirm.vue'

@Options({
  components: {
    UserConfirm
  }
})
export default class Confirm extends Vue {}
</script>
