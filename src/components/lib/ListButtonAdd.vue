<template>
  <v-fab-transition>
    <v-btn
      key="add"
      v-has-perms="perms"
      color="accent"
      icon
      size="56"
      elevation="6"
      class="fab-add"
      @click="addToList"
    >
      <v-icon color="white">
        add
      </v-icon>
    </v-btn>
  </v-fab-transition>
</template>

<script>
export default {
  props: {
    perms: {
      type: String,
      required: true
    }
  },
  emits: ['add-to-list'],
  methods: {
    addToList() {
      this.$emit('add-to-list')
    }
  }
}
</script>

<style></style>
