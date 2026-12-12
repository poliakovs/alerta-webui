<template>
  <div class="profile">
    <v-card
      flat
      class="mx-auto"
      max-width="800"
    >
      <v-form ref="form">
        <v-card elevation="2">
          <v-card-title>
            <span class="text-h5">
              Profile
            </span>
          </v-card-title>

          <v-row no-gutters>
            <v-col class="d-flex align-center justify-center text-center">
              <v-avatar
                size="128"
                color="grey-lighten-4"
              >
                <v-img
                  v-if="avatar && !error"
                  :src="avatar"
                  @error="error = true"
                />
                <v-icon
                  v-else
                  size="148"
                  color="grey-lighten-2"
                >
                  account_circle
                </v-icon>
              </v-avatar>
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col class="d-flex align-center justify-center text-center">
              <b>{{ profile.name }}</b>
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col class="d-flex align-center justify-center text-center">
              <span
                v-if="profile.preferred_username && !profile.preferred_username.includes('@')"
              >@</span>
              {{ profile.preferred_username }}
            </v-col>
          </v-row>

          <v-card-text>
            <v-container class="pa-6">
              <v-row dense>
                <v-col
                  cols="12"
                >
                  <v-text-field
                    :model-value="profile.name"
                    :label="$t('FullName')"
                    readonly
                  />
                </v-col>
                <v-col
                  cols="9"
                >
                  <v-text-field
                    :model-value="profile.preferred_username"
                    :label="$t('Username')"
                    readonly
                  />
                </v-col>

                <v-col
                  v-if="provider[profile.provider]"
                  cols="3"
                >
                  <v-text-field
                    :model-value="provider[profile.provider].text"
                    :label="$t('Provider')"
                    readonly
                  />
                </v-col>

                <v-col
                  cols="12"
                >
                  <v-text-field
                    :model-value="profile.sub"
                    :label="$t('UserID')"
                    readonly
                  />
                </v-col>

                <v-col
                  cols="12"
                >
                  <v-text-field
                    v-if="profile.oid"
                    :model-value="profile.oid"
                    :label="$t('PrimaryUserID')"
                    readonly
                  />
                </v-col>

                <v-col
                  cols="12"
                >
                  <v-text-field
                    :model-value="profile.email"
                    :label="$t('Email')"
                    readonly
                    prepend-icon="email"
                  >
                    <template #append-inner>
                      <v-icon
                        v-if="profile.email_verified"
                        color="success"
                      >
                        check
                      </v-icon>
                      <v-icon
                        v-else
                        color="error"
                      >
                        clear
                      </v-icon>
                    </template>
                  </v-text-field>
                </v-col>

                <v-col
                  v-if="$config.customer_views"
                  cols="12"
                >
                  <v-combobox
                    :model-value="customers"
                    :label="$t('Customers')"
                    chips
                    multiple
                    readonly
                    placeholder="(none)"
                    persistent-placeholder
                    :hide-no-data="false"
                  >
                    <template #chip="{ item }">
                      <v-chip size="default">
                        <strong>{{ item.title }}</strong>&nbsp;(customer)
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
                <v-col
                  cols="12"
                >
                  <v-combobox
                    :model-value="profile.orgs"
                    :label="$t('Organizations')"
                    chips
                    multiple
                    readonly
                    placeholder="(none)"
                    persistent-placeholder
                    :hide-no-data="false"
                  >
                    <template #chip="{ item }">
                      <v-chip size="default">
                        <strong>{{ item.title }}</strong>&nbsp;(org)
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
                <v-col
                  cols="12"
                >
                  <v-combobox
                    :model-value="profile.groups"
                    :label="$t('Groups')"
                    chips
                    multiple
                    readonly
                    placeholder="(none)"
                    persistent-placeholder
                    :hide-no-data="false"
                  >
                    <template #chip="{ item }">
                      <v-chip size="default">
                        <strong>{{ item.title }}</strong>&nbsp;(group)
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
                <v-col
                  cols="12"
                >
                  <v-combobox
                    :model-value="profile.roles"
                    :label="$t('Roles')"
                    chips
                    multiple
                    readonly
                    placeholder="(none)"
                    persistent-placeholder
                    :hide-no-data="false"
                  >
                    <template #chip="{ item }">
                      <v-chip size="default">
                        <strong>{{ item.title }}</strong>&nbsp;(role)
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
                <v-col
                  cols="12"
                >
                  <v-combobox
                    :model-value="scopes"
                    :label="$t('Scopes')"
                    chips
                    multiple
                    readonly
                    placeholder="(none)"
                    persistent-placeholder
                    :hide-no-data="false"
                  >
                    <template #chip="{ item }">
                      <v-chip size="default">
                        <strong>{{ item.title }}</strong>&nbsp;(scope)
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn
              color="blue-darken-1"
              variant="text"
              disabled
            >
              {{ $t('Cancel') }}
            </v-btn>
            <v-btn
              color="blue-darken-1"
              variant="text"
              disabled
            >
              {{ $t('Save') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-card>
  </div>
</template>

<script>
export default {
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
    },
    error: false
  }),
  computed: {
    profile() {
      return this.$store.getters['auth/getPayload'] || {}
    },
    avatar() {
      return this.$store.getters['auth/getAvatar']
    },
    scopes() {
      return this.$store.getters['auth/scopes']
    },
    customers() {
      return this.$store.getters['auth/customers']
    }
  },
  mounted() {
  },
  methods: {
  }
}
</script>

<style>
/* Vuetify 1.5 showed full size chips in the read-only comboboxes */
.profile .v-field .v-chip {
  --v-chip-height: 32px;
}
</style>
