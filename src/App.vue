<template>
  <v-app
    id="alerta"
    :theme="isDark ? 'dark' : 'light'"
  >
    <div v-if="!isKiosk">
      <v-navigation-drawer
        v-if="isLoggedIn || !isAuthRequired || isAllowReadonly"
        v-model="drawer"
        disable-resize-watcher
      >
        <v-toolbar
          :color="isDark ? '#616161' : '#eeeeee'"
          flat
        >
          <v-btn
            icon
            @click.stop="drawer = !drawer"
          >
            <v-icon>menu</v-icon>
          </v-btn>

          <router-link
            to="/"
            class="toolbar-title"
          >
            <img
              v-if="$config.site_logo_url"
              :src="$config.site_logo_url"
              height="48"
            >
            <v-toolbar-title
              v-else
              class="logo"
            >
              alerta
            </v-toolbar-title>
          </router-link>
        </v-toolbar>

        <v-divider />
        <v-list
          density="compact"
          color="primary"
          class="nav-list"
        >
          <template
            v-for="(item, index) in items"
            :key="index"
          >
            <v-list-item
              v-if="item.icon && item.show"
              v-has-perms="item.perms"
              :to="item.path"
              :prepend-icon="item.icon"
            >
              <v-list-item-title>
                {{ item.text }}
                <v-icon
                  v-if="item.appendIcon"
                  size="small"
                >
                  {{ item.appendIcon }}
                </v-icon>
              </v-list-item-title>
            </v-list-item>

            <v-list-group
              v-else-if="item.queries && item.queries.length > 0"
              :value="item.text"
              expand-icon="expand_more"
              collapse-icon="expand_less"
            >
              <template #activator="{ props }">
                <v-list-item
                  v-bind="props"
                  :title="item.text"
                />
              </template>
              <v-list-item
                v-for="(q, i) in item.queries"
                :key="i"
                :title="q.text"
                @click="submitSearch(q.query)"
              >
                <template #append>
                  <v-icon
                    size="small"
                    @click.stop="deleteSearch(q)"
                  >
                    {{ q.icon }}
                  </v-icon>
                </template>
              </v-list-item>
            </v-list-group>

            <v-divider
              v-else-if="item.divider"
            />
          </template>
        </v-list>
      </v-navigation-drawer>

      <v-toolbar
        v-if="selected.length == 0"
        :color="isDark ? '#616161' : '#eeeeee'"
        flat
        class="mb-1"
      >
        <v-btn
          icon
          @click.stop="drawer = !drawer"
        >
          <v-icon>menu</v-icon>
        </v-btn>

        <router-link
          to="/"
          class="toolbar-title"
        >
          <img
            v-if="$config.site_logo_url"
            :src="$config.site_logo_url"
            height="48"
          >
          <v-toolbar-title
            v-else
            class="logo"
          >
            alerta
          </v-toolbar-title>
        </router-link>

        <v-spacer />

        <v-text-field
          v-if="$route.name === 'alerts'"
          v-model="searchText"
          :flat="!hasFocus"
          :label="$t('Search')"
          prepend-inner-icon="search"
          variant="solo"
          density="comfortable"
          single-line
          hide-details
          clearable
          clear-icon="clear"
          class="toolbar-search mr-3 hidden-sm-and-down"
          @focus="hasFocus = true"
          @blur="hasFocus = false"
          @change="submitSearch(searchText)"
          @click:clear="clearSearch"
        >
          <!-- saved searches live in the user's profile, so the pin needs a login -->
          <template
            v-if="isLoggedIn"
            #append
          >
            <v-tooltip location="bottom">
              <template #activator="{ props }">
                <v-icon
                  v-bind="props"
                  :aria-label="$t('SaveSearch')"
                  :color="isSearchSaved ? 'primary' : undefined"
                  :class="{ 'search-pin--empty': !searchText, 'search-pin--saved': isSearchSaved }"
                  @click="saveSearch"
                >
                  push_pin
                </v-icon>
              </template>
              <span>{{ $t('SaveSearch') }}</span>
            </v-tooltip>
          </template>
        </v-text-field>

        <div
          v-if="$route.name === 'alerts'"
          v-show="isLoggedIn"
        >
          <v-tooltip
            location="bottom"
            open-delay="3000"
          >
            <template #activator="{ props }">
              <v-switch
                v-bind="props"
                :model-value="isWatch"
                hide-details
                @update:model-value="toggle('isWatch', $event)"
              />
            </template>
            <span>{{ $t('Watch') }}</span>
          </v-tooltip>
        </div>

        <v-spacer class="hidden-sm-and-down" />

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isLoggedIn || !isAuthRequired || isAllowReadonly"
              v-bind="props"
              icon
              variant="text"
              @click="toggleFullScreen"
            >
              <v-icon>{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('FullScreen') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isLoggedIn || !isAuthRequired || isAllowReadonly"
              v-bind="props"
              icon
              variant="text"
              @click="refresh"
            >
              <v-icon>refresh</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Refresh') }}</span>
        </v-tooltip>

        <v-menu
          v-if="isLoggedIn"
          v-model="menu"
          :close-on-content-click="false"
          min-width="236"
          location="bottom end"
        >
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
            >
              <v-avatar
                size="32"
                variant="text"
              >
                <v-img
                  v-if="avatar && !error"
                  :src="avatar"
                  @error="error = true"
                />
                <v-icon v-else>
                  {{ navbar.signin.icon }}
                </v-icon>
              </v-avatar>
            </v-btn>
          </template>

          <profile-me
            v-if="profile"
            :profile="profile"
            @close="menu = false"
          />
        </v-menu>

        <span class="hidden-xs">
          <v-btn
            v-show="!isLoggedIn && isSignupEnabled"
            color="primary"
            variant="outlined"
            rounded="pill"
            class="mx-2"
            to="/signup"
          >
            {{ $t('SignUp') }}
          </v-btn>
          <v-btn
            v-show="!isLoggedIn"
            color="primary"
            variant="elevated"
            rounded="pill"
            class="mx-2"
            to="/login"
          >
            {{ $t('LogIn') }}
          </v-btn>
        </span>
      </v-toolbar>

      <v-toolbar
        v-if="selected.length > 0"
        :color="isDark ? '#8e8e8e' : '#bcbcbc'"
        elevation="4"
        class="mb-1"
      >
        <v-btn
          icon
          @click="clearSelected"
        >
          <v-icon>arrow_back</v-icon>
        </v-btn>
        <span class="hidden-sm-and-down">
          <v-toolbar-title>
            Back
          </v-toolbar-title>
        </span>
        <v-spacer />

        <span class="text-subtitle-1">
          {{ selected.length }}<span class="hidden-sm-and-down">&nbsp;{{ $t('selected') }}</span>
        </span>

        <v-spacer />

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain"
              @click="toggleWatch()"
            >
              <v-icon>visibility</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Watch') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain"
              @click="bulkAckAlert()"
            >
              <v-icon>check</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Ack') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain"
              @click="bulkShelveAlert()"
            >
              <v-icon>schedule</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Shelve') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain"
              @click="takeBulkAction('close')"
            >
              <v-icon>highlight_off</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Close') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="btn--plain"
              @click="bulkDeleteAlert()"
            >
              <v-icon>delete</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Delete') }}</span>
        </v-tooltip>

        <v-menu location="bottom end">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              size="small"
              class="btn--plain px-1 mx-0"
            >
              <v-icon size="small">
                more_vert
              </v-icon>
            </v-btn>
          </template>

          <v-list>
            <v-list-subheader>Actions</v-list-subheader>
            <v-divider />
            <v-list-item
              v-for="(action, i) in actions"
              :key="i"
              @click="takeBulkAction(action)"
            >
              <v-list-item-title>{{ $filters.splitCaps(action) }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>

        <v-spacer />

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isLoggedIn || !isAuthRequired || isAllowReadonly"
              v-bind="props"
              icon
              variant="text"
              @click="toggleFullScreen"
            >
              <v-icon>{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('FullScreen') }}</span>
        </v-tooltip>

        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-show="isLoggedIn || !isAuthRequired || isAllowReadonly"
              v-bind="props"
              icon
              variant="text"
              @click="refresh"
            >
              <v-icon>refresh</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Refresh') }}</span>
        </v-tooltip>

        <v-menu
          v-if="isLoggedIn"
          v-model="menu"
          :close-on-content-click="false"
          min-width="236"
          location="bottom end"
        >
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
            >
              <v-avatar
                size="32"
                variant="text"
              >
                <v-img
                  v-if="avatar && !error"
                  :src="avatar"
                  @error="error = true"
                />
                <v-icon v-else>
                  {{ navbar.signin.icon }}
                </v-icon>
              </v-avatar>
            </v-btn>
          </template>

          <profile-me
            v-if="profile"
            :profile="profile"
            @close="menu = false"
          />
        </v-menu>

        <span class="hidden-xs">
          <v-btn
            v-show="!isLoggedIn && isSignupEnabled"
            color="primary"
            variant="outlined"
            rounded="pill"
            class="mx-2"
            disabled
          >
            {{ $t('SignUp') }}
          </v-btn>
          <v-btn
            v-show="!isLoggedIn"
            color="primary"
            rounded="pill"
            class="mx-2"
            disabled
          >
            {{ $t('LogIn') }}
          </v-btn>
        </span>
      </v-toolbar>
    </div>

    <v-main>
      <banner />
      <router-view />
      <snackbar />
    </v-main>

    <div v-if="!isKiosk">
      <span class="hidden-sm-and-up">
        <v-btn
          v-show="!isLoggedIn && isSignupEnabled"
          block
          rounded="pill"
          variant="outlined"
          color="primary"
          to="/signup"
          :disabled="selected.length > 0"
        >
          {{ $t('SignUp') }}
        </v-btn>
        <v-btn
          v-show="!isLoggedIn"
          block
          rounded="pill"
          color="primary"
          to="/login"
          :disabled="selected.length > 0"
        >
          {{ $t('LogIn') }}
        </v-btn>
      </span>
    </div>
  </v-app>
</template>

<script>
import Banner from '@/components/lib/Banner.vue'
import ProfileMe from '@/components/auth/ProfileMe.vue'
import Snackbar from '@/components/lib/Snackbar.vue'

import i18n from '@/plugins/i18n'

export default {
  name: 'App',
  components: {
    Banner,
    ProfileMe,
    Snackbar
  },
  props: [],
  data: () => ({
    hasFocus: false,
    searchText: null,
    menu: false,
    message: false,
    hints: true,
    dialog: false,
    drawer: false,
    navbar: {
      signin: { icon: 'account_circle', text: i18n.t('SignIn'), path: '/login' }
    },
    error: false
  }),
  computed: {
    items() {
      return [
        {
          icon: 'list',
          text: i18n.t('Alerts'),
          path: '/alerts',
          perms: 'read:alerts',
          show: true
        },
        {
          icon: 'expand_less',
          'icon-alt': 'expand_more',
          text: i18n.t('Searches'),
          model: false,
          queries: this.queries
        },
        {
          icon: 'timer',
          text: i18n.t('Heartbeats'),
          path: '/heartbeats',
          perms: 'read:heartbeats',
          show: true
        },
        {
          icon: 'person',
          text: i18n.t('Users'),
          path: '/users',
          perms: 'admin:users',
          show: true
        },
        {
          icon: 'people',
          text: i18n.t('Groups'),
          path: '/groups',
          perms: 'read:groups',
          show: this.$config.provider == 'basic'
        },
        {
          icon: 'domain',
          text: i18n.t('Customers'),
          path: '/customers',
          perms: 'read:customers',
          show: this.$config.customer_views
        },
        {
          icon: 'notifications_off',
          text: i18n.t('Blackouts'),
          path: '/blackouts',
          perms: 'read:blackouts',
          show: true
        },
        {
          icon: 'security',
          text: i18n.t('Permissions'),
          path: '/perms',
          perms: 'read:perms',
          show: true
        },
        {
          icon: 'vpn_key',
          text: i18n.t('APIKeys'),
          path: '/keys',
          perms: 'read:keys',
          show: this.isLoggedIn || !this.isAuthRequired
        },
        {
          icon: 'assessment',
          text: i18n.t('Reports'),
          path: '/reports',
          perms: 'read:alerts',
          show: true
        },
        { divider: true},
        {
          icon: 'account_circle',
          text: i18n.t('Profile'),
          path: '/profile',
          perms: null,
          show: this.isLoggedIn
        },
        {
          icon: 'settings',
          text: i18n.t('Settings'),
          path: '/settings',
          perms: null,
          show: this.isLoggedIn
        },
        // { icon: 'chat_bubble', text: 'Send feedback' },
        {
          icon: 'help',
          text: i18n.t('Help'),
          path: '/help',
          appendIcon: 'open_in_new',
          perms: null,
          show: true
        },
        {
          icon: 'info',
          text: i18n.t('About'),
          path: '/about',
          perms: 'read:management',
          show: true
        }
      ]
    },
    isDark() {
      return this.$store.getters.getPreference('isDark')
    },
    isWatch() {
      return this.$store.state.alerts.isWatch
    },
    languagePref() {
      return this.$store.getters.getPreference('languagePref')
    },
    isKiosk() {
      return this.$store.state.alerts.isKiosk
    },
    isLoggedIn() {
      return this.$store.getters['auth/isLoggedIn']
    },
    isSearchSaved() {
      return !!this.searchText && this.$store.getters.getUserQueries.some(q => q.q === this.searchText)
    },
    isAuthRequired() {
      return this.$config.auth_required
    },
    isAllowReadonly() {
      return this.$config.allow_readonly
    },
    isSignupEnabled() {
      return this.$config.signup_enabled
    },
    profile() {
      return this.$store.state.auth.payload || {}
    },
    query() {
      return this.$store.state.alerts.query
        ? this.$store.state.alerts.query.q
        : null
    },
    queries() {
      return this.$store.getters.getUserQueries.map(query => (
        {
          icon: 'remove_circle_outline',
          text: query.text,
          path: '/alerts',
          query: query.q,
          perms: 'read:alerts',
          show: true
        }))
    },
    actions() {
      return this.$config.actions
    },
    selected() {
      return this.$store.state.alerts.selected
    },
    ackTimeout() {
      return this.$store.getters.getPreference('ackTimeout')
    },
    shelveTimeout() {
      return this.$store.getters.getPreference('shelveTimeout')
    },
    username() {
      return this.$store.getters['auth/getUsername']
    },
    avatar() {
      return this.$store.getters['auth/getAvatar']
    }
  },
  watch: {
    query: {
      handler(val) {
        this.searchText = val
      },
      immediate: true
    },
    isKiosk(val) {
      if (val) {
        this.toggleFullScreen()
      }
    },
    languagePref(val) {
      i18n.locale = val
    }
  },
  mounted() {
    if (this.isLoggedIn) {
      this.$store.dispatch('getUserPrefs')
      this.$store.dispatch('getUserQueries')
    }
  },
  methods: {
    submitSearch(query) {
      this.$store.dispatch('alerts/updateQuery', { q: query })
      this.$router.push({
        query: { ...this.$router.query, q: query },
        hash: this.$store.getters['alerts/getHash']
      })
      this.refresh()
    },
    clearSearch() {
      this.searchText = null
      this.$store.dispatch('alerts/updateQuery', {})
      this.$router.push({
        query: { ...this.$router.query, q: undefined },
        hash: this.$store.getters['alerts/getHash']
      })
      this.refresh()
    },
    clearSelected() {
      this.$store.dispatch('alerts/updateSelected', [])
    },
    saveSearch() {
      if (this.searchText) {
        this.$store.dispatch('addUserQuery', {
          text: this.searchText,
          q: this.searchText
        })
      }
    },
    deleteSearch(query) {
      this.$store.dispatch('removeUserQuery', query)
    },
    takeBulkAction(action) {
      Promise.all(this.selected.map(a => this.$store.dispatch('alerts/takeAction', [a.id, action, '']))).then(() => {
        this.clearSelected()
        this.$store.dispatch('alerts/getAlerts')
      })
    },
    bulkAckAlert() {
      this.selected.map(a => {
        this.$store
          .dispatch('alerts/takeAction', [
            a.id,
            'ack',
            '',
            this.ackTimeout
          ])
      })
        .reduce(() => this.clearSelected())
    },
    bulkShelveAlert() {
      Promise.all(this.selected.map(a => {
        this.$store
          .dispatch('alerts/takeAction', [
            a.id,
            'shelve',
            '',
            this.shelveTimeout
          ])
      })).then(() => {
        this.clearSelected()
        this.$store.dispatch('alerts/getAlerts')
      })
    },
    isWatched(tags) {
      const tag = `watch:${this.username}`
      return tags ? tags.indexOf(tag) > -1 : false
    },
    toggleWatch() {
      var map
      if (this.selected.some(x => !this.isWatched(x.tags))) {
        map = this.selected.map(a => this.watchAlert(a.id))
      } else {
        map = this.selected.map(a => this.unwatchAlert(a.id))
      }
    
      Promise.all(map).then(() => {
        this.clearSelected()
        this.$store.dispatch('alerts/getAlerts')
      })
    },
    watchAlert(id) {
      this.$store.dispatch('alerts/watchAlert', id)
    },
    unwatchAlert(id) {
      this.$store.dispatch('alerts/unwatchAlert', id)
    },
    bulkDeleteAlert() {
      confirm(i18n.t('ConfirmDelete')) &&
        Promise.all(this.selected.map(a => this.$store.dispatch('alerts/deleteAlert', a.id, false))).then(() => {
          this.clearSelected()
          this.$store.dispatch('alerts/getAlerts')
        })
    },
    toggle(sw, value) {
      this.$store.dispatch('alerts/toggle', [sw, value])
    },
    toggleFullScreen() {
      let elem = document.getElementById('alerta')
      if (!this.isFullscreen()) {
        elem.requestFullscreen()
      } else {
        document.exitFullscreen()
      }
    },
    isFullscreen() {
      return document.fullscreenElement
    },
    refresh() {
      this.$store.dispatch('set', ['refresh', true])
      setTimeout(() => {
        this.$store.dispatch('set', ['refresh', false])
      }, 300)
    }
  }
}
</script>

<style>

@import "./assets/css/fonts.css";

.toolbar-title {
  color: inherit;
  text-decoration: inherit;
}

.logo {
  font-family: "Sonsie One", cursive;
  font-size: 26px;
  letter-spacing: normal;
}

/* Vuetify 1.5 gave the solo field a wide intrinsic basis next to the spacers */
.toolbar-search {
  flex: 1 1 270px;
}

/* nothing to save until a search is entered; stays hoverable for its tooltip */
.toolbar-search .search-pin--empty {
  opacity: 0.38;
}

/* the current search is already one of the saved searches */
.toolbar-search .search-pin--saved {
  opacity: 1;
}

/* Vuetify 1.5 marked the current page with primary text only, no background */
.nav-list .v-list-item--active > .v-list-item__overlay {
  opacity: 0;
}
.nav-list .v-list-item-title .v-icon {
  font-size: 14px;
}
</style>
