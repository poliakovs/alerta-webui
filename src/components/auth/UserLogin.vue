<template>
  <v-container class="fill-height pa-6">
    <v-row
      align="center"
      class="fill-height"
      no-gutters
    >
      <v-col
        v-if="isBasicAuth"
        cols="12"
        sm="8"
        offset-sm="2"
      >
        <p class="text-center text-h5 font-weight-medium mb-4">
          {{ $t('LoginToContinue') }}
        </p>
        <v-form @submit.prevent="login()">
          <v-text-field
            v-model.trim="username"
            name="login"
            type="text"
            :label="$t('Username')"
            prepend-inner-icon="alternate_email"
            variant="outlined"
          />
          <v-text-field
            v-model="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            :label="$t('Password')"
            :append-inner-icon="showPassword ? 'visibility_off' : 'visibility'"
            variant="outlined"
            @click:append-inner="showPassword = !showPassword"
          />
          <v-btn
            block
            color="primary"
            type="submit"
          >
            {{ $t('LogIn') }}
          </v-btn>
        </v-form>
        <div class="text-center">
          <v-btn
            variant="text"
            color="primary"
            to="/signup"
            :disabled="!signupEnabled"
          >
            {{ $t('CreateAccount') }}
          </v-btn>
          <v-btn
            variant="text"
            color="primary"
            to="/forgot"
          >
            {{ $t('ForgotPassword') }}
          </v-btn>
        </div>
      </v-col>

      <v-col
        v-else-if="$config.provider == 'saml2'"
        cols="12"
        sm="8"
        offset-sm="2"
      >
        <div>
          <p class="text-center text-h5 font-weight-medium mb-4">
            SAML2 Authentication uses pop-up windows.
          </p>
          <p class="text-center text-subtitle-1 font-weight-medium mb-4">
            Please allow pop-ups from <kbd>{{ host }}</kbd>
          </p>
        </div>
        <div v-show="message && !error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ message }}
          </p>
        </div>
        <div v-show="error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ $t('UnspecifiedProblem') }}
            <a
              href="#"
              @click="authenticateUsingSAML"
            >
              {{ $t('TryAgain') }}
            </a>
          </p>
          <p class="text-center text-subtitle-1 font-weight-medium mb-4">
            {{ $t('Error') }}: {{ error }}
          </p>
        </div>
      </v-col>

      <v-col
        v-else-if="$config.provider == 'cas'"
        cols="12"
        sm="8"
        offset-sm="2"
      >
        <div v-show="message && !error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ message }}
          </p>
          <div class="text-center">
            <v-progress-circular
              indeterminate
              color="primary"
            />
          </div>
        </div>
        <div v-show="error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ $t('UnspecifiedProblem') }}
          </p>
          <p class="text-center text-subtitle-1 font-weight-medium mb-4">
            {{ $t('Error') }}: {{ error }}
          </p>
        </div>
      </v-col>

      <v-col
        v-else
        cols="12"
        sm="8"
        offset-sm="2"
      >
        <div v-show="message && !error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ message }}
          </p>
        </div>
        <div v-show="error">
          <p class="text-center text-h5 font-weight-medium mb-4">
            {{ $t('UnspecifiedProblem') }}
            <a
              href="#"
              @click="authenticate"
            >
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
import i18n from '@/plugins/i18n'

export default {
  props: [],
  data: () => ({
    host: window.location.origin,
    username: null,
    password: null,
    showPassword: false,
    message: null,
    error: null
  }),
  computed: {
    isBasicAuth() {
      return this.$config.provider == 'basic' || this.$config.provider == 'ldap'
    },
    authProvider() {
      let providers = this.$store.getters['auth/getOptions']['providers']
      return providers[this.$config.provider] ? providers[this.$config.provider].name : null
    },
    signupEnabled() {
      return this.$store.getters.getConfig('signup_enabled')
    }
  },
  created() {
    if (this.$config.provider == 'saml2') {
      this.authenticateUsingSAML()
    } else if (this.$config.provider == 'cas') {
      this.authenticateUsingCAS()
    } else if (this.authProvider) {
      this.authenticate()
    }
  },
  methods: {
    casServiceUrl() {
      const service = new URL(window.location.href)
      service.searchParams.delete('ticket')
      return service.toString()
    },
    authenticateUsingCAS() {
      const ticket = this.$route.query.ticket
      const service = window.sessionStorage.getItem('alerta-cas-service') || this.casServiceUrl()

      if (ticket) {
        this.message = 'Completing CAS authentication ...'
        this.$store
          .dispatch('auth/authenticateCas', {ticket, service})
          .then(() => {
            window.sessionStorage.removeItem('alerta-cas-service')
            this.$router.push({path: this.$route.query.redirect || '/'})
          })
          .catch(error => {
            this.error = error.response && error.response.data
              ? error.response.data.message
              : error.message
          })
        return
      }

      if (!this.$config.cas_server) {
        this.error = 'CAS authentication requires the cas_server web UI setting.'
        return
      }

      this.message = 'Redirecting to CAS ...'
      window.sessionStorage.setItem('alerta-cas-service', service)
      const casLoginUrl = `${this.$config.cas_server.replace(/\/$/, '')}/login`
      window.location.assign(`${casLoginUrl}?service=${encodeURIComponent(service)}`)
    },
    login() {
      let credentials = {
        username: this.username,
        password: this.password
      }
      this.$store
        .dispatch('auth/login', credentials)
        .then(() => this.$router.push({ path: this.$route.query.redirect || '/' }))
        .catch(error => this.error = error.response.data.message)
    },
    authenticate() {
      if (this.authProvider) {
        this.message = `Authenticating with ${this.authProvider} ...`
        this.$store
          .dispatch('auth/authenticate', this.$config.provider)
          .then(() => this.$router.push({ path: this.$route.query.redirect || '/' }))
          .catch(error => this.error = error.response.data.message)
      } else {
        this.message = i18n.t('AuthNotPossible')
        this.error = `Unknown authentication provider (${this.$config.provider})`
      }
    },
    authenticateUsingSAML() {
      let auth_win
      window.addEventListener('message', event => {
        if (event.source === auth_win) {
          if (event.data && event.data.status && event.data.status === 'ok' && event.data.token) {
            this.$store
              .dispatch('auth/setToken', event.data)
              .then(() => this.$router.push({ path: this.$route.query.redirect || '/' }))
              .catch(error => this.error = error.response.data.message)
          } else {
            this.message = i18n.t('AuthNotPossible')
            this.error = event.data.message ? event.data.message : JSON.stringify(event)
          }
        }
        return
      })
      auth_win = window.open(this.$config.endpoint + '/auth/saml', i18n.t('AuthInProgress'))
    }
  }
}
</script>

<style></style>
