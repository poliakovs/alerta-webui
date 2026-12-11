<template>
  <div class="customers">
    <customer-list />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import CustomerList from '@/components/CustomerList.vue'

@Options({
  components: {
    CustomerList
  }
})
export default class Customers extends Vue {}
</script>
