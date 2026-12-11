<template>
  <user-reset />
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserReset from '@/components/auth/UserReset.vue'

@Options({
  components: {
    UserReset
  }
})
export default class Reset extends Vue {}
</script>
