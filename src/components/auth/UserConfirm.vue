<template>
  <v-container class="fill-height pa-6">
    <v-row
      align="center"
      class="fill-height"
      no-gutters
    >
      <v-col
        cols="12"
        sm="8"
        offset-sm="2"
      >
        <div v-show="message">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ $t('Thanks') }} {{ message }}{{ $t('YouCanNowLogin1') }} <a href="/login">
              {{ $t('YouCanNowLogin2') }}
            </a>
          </p>
        </div>
        <div v-show="error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ $t('EmailConfirmFailed') }}
            <a href="/">
              {{ $t('TryAgain') }}
            </a>
          </p>
          <p class="text-center text-subtitle-1 font-weight-medium mb-4">
            {{ $t('Error') }}: {{ error }}
          </p>
        </div>
      </v-col>
      <v-col
        cols="12"
        sm="8"
        offset-sm="2"
      />
    </v-row>
  </v-container>
</template>

<script>
export default {
  data: () => ({
    message: null,
    error: null
  }),
  mounted() {
    this.$store
      .dispatch('auth/confirm', this.$route.params.token)
      .then(response => this.message = response.message)
      .catch(error => this.error = error.response.data.message)
  }
}
</script>

<style></style>
