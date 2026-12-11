<template>
  <div class="users">
    <user-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import UserList from '@/components/UserList.vue'

@Options({
  components: {
    UserList
  }
})
export default class Users extends Vue {}
</script>
