<template>
  <div class="keys">
    <api-key-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import ApiKeyList from '@/components/ApiKeyList.vue'

@Options({
  components: {
    ApiKeyList
  }
})
export default class ApiKeys extends Vue {}
</script>
