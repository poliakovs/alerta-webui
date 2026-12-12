<template>
  <div class="settings">
    <preferences />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import Preferences from '@/components/Preferences.vue'

export default defineComponent({
  name: 'Settings',
  components: {
    Preferences
  }
})
</script>
