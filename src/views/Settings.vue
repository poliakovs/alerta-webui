<template>
  <div class="settings">
    <preferences />
  </div>
</template>

<script lang="ts">
import { Options, Vue } from 'vue-property-decorator'
import Preferences from '@/components/Preferences.vue'

@Options({
  components: {
    Preferences
  }
})
export default class Settings extends Vue {}
</script>
