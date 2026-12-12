<template>
  <v-card
    max-width="350"
    elevation="8"
  >
    <v-list>
      <v-list-item>
        <v-list-item-title>{{ profile.name }}</v-list-item-title>
        <v-list-item-subtitle>
          <span>
            <span
              v-if="profile.preferred_username && !profile.preferred_username.includes('@')"
            >@</span>{{ profile.preferred_username }}
          </span>
        </v-list-item-subtitle>

        <template #append>
          <v-tooltip
            v-if="profile.provider && profile.provider != 'basic' && provider[profile.provider]"
            location="top"
          >
            <template #activator="{ props }">
              <v-icon
                v-bind="props"
                :icon="`class:${provider[profile.provider].icon}`"
              />
            </template>
            <span>{{ provider[profile.provider].text }}</span>
          </v-tooltip>
          <v-tooltip
            v-else-if="profile.email_verified"
            location="top"
          >
            <template #activator="{ props }">
              <v-icon v-bind="props">
                verified_user
              </v-icon>
            </template>
            <span>({{ $t('EmailVerified') }})</span>
          </v-tooltip>
          <v-tooltip
            v-else
            location="top"
          >
            <template #activator="{ props }">
              <v-icon
                v-bind="props"
                icon="class:fas fa-user-times"
              />
            </template>
            <span>{{ $t('EmailNotVerified') }}</span>
          </v-tooltip>
        </template>
      </v-list-item>
    </v-list>

    <v-divider />

    <v-list>
      <v-list-item
        v-if="$config.customer_views"
      >
        <v-list-item-title>
          <span
            v-for="(customer, index) in customers"
            :key="index"
          >
            <v-chip
              v-if="index < 3"
              variant="outlined"
              size="small"
            >
              <span>{{ customer }}</span>
            </v-chip>
            <span
              v-if="index === 3"
              class="text-grey text-caption"
            >(+{{ customers.length - 1 }} {{ $t('others') }})</span>
          </span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ $t('Customers') }}</v-list-item-subtitle>
      </v-list-item>

      <v-list-item v-if="profile.orgs">
        <v-list-item-title>
          <span
            v-for="(org, index) in profile.orgs"
            :key="index"
          >
            <v-chip
              v-if="index < 3"
              size="small"
            >
              <span>{{ org }}</span>
            </v-chip>
            <span
              v-if="index === 3"
              class="text-grey text-caption"
            >(+{{ profile.orgs.length - 1 }} {{ $t('others') }})</span>
          </span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ $t('Organizations') }}</v-list-item-subtitle>
      </v-list-item>
      <v-list-item v-if="profile.groups">
        <v-list-item-title>
          <span
            v-for="(group, index) in profile.groups"
            :key="index"
          >
            <v-chip
              v-if="index < 3"
              size="small"
            >
              <span>{{ group }}</span>
            </v-chip>
            <span
              v-if="index === 3"
              class="text-grey text-caption"
            >(+{{ profile.groups.length - 1 }} {{ $t('others') }})</span>
          </span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ $t('Groups') }}</v-list-item-subtitle>
      </v-list-item>
      <v-list-item v-if="profile.roles">
        <v-list-item-title>
          <span
            v-for="(role, index) in profile.roles"
            :key="index"
          >
            <v-chip
              v-if="index < 3"
              size="small"
            >
              <span>{{ role }}</span>
            </v-chip>
            <span
              v-if="index === 3"
              class="text-grey text-caption"
            >(+{{ profile.roles.length - 1 }} {{ $t('others') }})</span>
          </span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ $t('Roles') }}</v-list-item-subtitle>
      </v-list-item>
      <v-list-item>
        <v-list-item-title>
          <span
            v-for="(scope, index) in scopes"
            :key="index"
          >
            <v-chip
              v-if="index < 3"
              size="small"
            >
              <span>{{ scope }}</span>
            </v-chip>
            <span
              v-if="index === 3"
              class="text-grey text-caption"
            >(+{{ scopes.length - 1 }} {{ $t('others') }})</span>
          </span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ $t('Scopes') }}</v-list-item-subtitle>
      </v-list-item>
    </v-list>

    <v-card-actions>
      <v-spacer />

      <v-btn
        variant="text"
        @click="close"
      >
        {{ $t('Cancel') }}
      </v-btn>
      <v-btn
        color="primary"
        variant="text"
        @click="logout()"
      >
        {{ $t('LogOut') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  props: {
    profile: {
      type: Object,
      required: true
    }
  },
  emits: ['close'],
  data: () => ({
    provider: {
      basic: { icon: 'fas fa-id-card', text: 'BasicAuth' },
      cas: { icon: 'fas fa-id-card', text: 'CAS' },
      ldap: { icon: 'fas fa-id-card', text: 'LDAP' },
      azure: { icon: 'fab fa-windows', text: 'Azure OAuth2' },
      cognito: { icon: 'fab fa-aws', text: 'Amazon Cognito' },
      github: { icon: 'fab fa-github', text: 'GitHub OAuth2' },
      gitlab: { icon: 'fab fa-gitlab', text: 'GitLab OAuth2' },
      google: { icon: 'fab fa-google', text: 'Google OAuth2' },
      keycloak: { icon: 'fas fa-key', text: 'Keycloak' },
      openid: { icon: 'fab fa-openid', text: 'OpenID Connect' },
      pingfederate: { icon: 'fas fa-id-badge', text: 'PingFederate' },
      saml2: { icon: 'fas fa-id-badge', text: 'SAML2' }
    }
  }),
  computed: {
    scopes() {
      return this.$store.getters['auth/scopes']
    },
    customers() {
      return this.$store.getters['auth/customers']
    }
  },
  methods: {
    logout() {
      this.$store.dispatch('clearUserPrefs')
      this.$store
        .dispatch('auth/logout')
        .then(response => {
          if (response.data.logoutUrl) {
            let redirectUrl =
              (this.$config.provider == 'keycloak'
                ? 'redirect_uri='
                : 'post_logout_redirect_url=') +
              this.$store.getters['auth/getOptions']['providers'][this.$config.provider]['redirectUri'] +
              '/logout'
            window.location.href = response.data.logoutUrl + '?' + redirectUrl
          } else {
            this.$router.push({ name: 'logout' })
          }
        })
      this.close()
    },
    close() {
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
/* Vuetify 1.5 tiles were 48px high: a 16px title tall enough for a row of
   small chips, with the subtitle right below it */
.v-list-item {
  min-height: 48px;
  padding-top: 0;
  padding-bottom: 0;
}
.v-list-item-title {
  height: 31px;
  font-size: 16px;
}
</style>
