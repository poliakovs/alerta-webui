<template>
  <div class="alert">
    <alert-detail
      :id="id"
      @close="$router.push({ name: 'alerts' })"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AlertDetail from '@/components/AlertDetail.vue'

export default defineComponent({
  name: 'Alert',
  components: {
    AlertDetail
  },
  props: {
    id: { type: String, required: false, default: undefined }
  }
})
</script>
