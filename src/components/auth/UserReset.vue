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
        <p class="text-center text-h5 font-weight-medium mb-4">
          <span>{{ $t('ChooseNewPassword') }}</span>
        </p>
        <v-form @submit.prevent="reset()">
          <v-text-field
            v-model="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            :label="$t('Password')"
            :append-inner-icon="showPassword ? 'visibility_off' : 'visibility'"
            variant="outlined"
            @click:append-inner="showPassword = !showPassword"
          />
          <v-text-field
            v-model="confirmPassword"
            name="confirm-password"
            :type="showPassword ? 'text' : 'password'"
            :label="$t('ConfirmPassword')"
            :append-inner-icon="showPassword ? 'visibility_off' : 'visibility'"
            variant="outlined"
            @click:append-inner="showPassword = !showPassword"
          />
          <v-btn
            block
            color="primary"
            type="submit"
          >
            {{ $t('ResetPassword') }}
          </v-btn>
        </v-form>
        <div class="text-center">
          <span class="text-body-2 font-weight-medium">
            {{ $t('AlreadyHaveAccount') }}
          </span>
          <v-btn
            variant="text"
            color="primary"
            to="/login"
          >
            {{ $t('SignIn') }}
          </v-btn>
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
  props: [],
  data: () => ({
    password: null,
    confirmPassword: null,
    showPassword: false
  }),
  methods: {
    reset() {
      this.$store
        .dispatch('auth/reset', [this.$route.params.token, this.password])
        .then(() => {
          /* give feedback to user that it worked, and auto-redirect? */
        })
    }
  }
}
</script>

<style></style>
