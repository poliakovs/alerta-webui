<template>
  <div class="customers">
    <customer-list />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import CustomerList from '@/components/CustomerList.vue'

export default defineComponent({
  name: 'Customers',
  components: {
    CustomerList
  }
})
</script>
