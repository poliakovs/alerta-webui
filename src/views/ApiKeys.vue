<template>
  <div class="keys">
    <api-key-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import ApiKeyList from '@/components/ApiKeyList.vue'

export default defineComponent({
  name: 'ApiKeys',
  components: {
    ApiKeyList
  }
})
</script>
