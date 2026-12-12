<template>
  <div class="api-key-list">
    <v-dialog
      v-model="dialog"
      max-width="500px"
    >
      <v-form ref="form">
        <v-card>
          <v-card-title>
            <span class="text-h5">
              {{ formTitle }}
            </span>
          </v-card-title>

          <v-card-text>
            <v-container>
              <v-row dense>
                <v-col cols="12">
                  <v-tooltip
                    v-if="editedItem.key"
                    location="end"
                  >
                    <template #activator="{ props }">
                      <v-text-field
                        v-bind="props"
                        v-model="editedItem.key"
                        :label="$t('APIKey')"
                        readonly
                        monospace
                        append-inner-icon="content_copy"
                        @click:append-inner="clipboardCopy(editedItem.key)"
                      />
                    </template>
                    <span>{{ copyIconText }}</span>
                  </v-tooltip>
                </v-col>
                <v-col
                  v-if="!isAdmin"
                  cols="12"
                >
                  <v-text-field
                    v-model="editedItem.user"
                    :label="$t('User')"
                    readonly
                  />
                </v-col>
                <v-col
                  v-if="isAdmin"
                  cols="12"
                >
                  <v-select
                    v-model="editedItem.user"
                    :items="users"
                    :label="$t('User')"
                  />
                </v-col>
                <v-col
                  v-if="$config.customer_views"
                  cols="12"
                >
                  <v-select
                    v-model="editedItem.customer"
                    :items="allowedCustomers"
                    :label="$t('Customer')"
                  />
                </v-col>
                <v-col cols="12">
                  <v-autocomplete
                    :model-value="editedItem.scopes"
                    :items="allowedScopes"
                    :label="$t('Scopes')"
                    variant="solo"
                    chips
                    clearable
                    multiple
                    @update:model-value="editedItem.scopes = $event || []"
                  >
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        size="default"
                        closable
                      >
                        <strong>{{ item.raw }}</strong>&nbsp;
                        <span>({{ $t('scope') }})</span>
                      </v-chip>
                    </template>
                  </v-autocomplete>
                </v-col>
                <v-col cols="12">
                  <v-menu
                    v-model="menu"
                    :close-on-content-click="false"
                    location="bottom start"
                    :offset="[0, -40]"
                    transition="scale-transition"
                    min-width="290px"
                  >
                    <template #activator="{ props }">
                      <v-text-field
                        v-bind="props"
                        v-model="pickerDate"
                        :label="$t('Expires')"
                        prepend-icon="event"
                        readonly
                      />
                    </template>
                    <v-date-picker
                      v-model="pickerDateValue"
                      :min="new Date().toISOString().slice(0, 10)"
                      :title="pickerDate ? pickerDate.slice(0, 4) : ''"
                      header-color="primary"
                      color="accent"
                      control-variant="modal"
                    />
                  </v-menu>
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.text"
                    label="Comment"
                  />
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn
              color="blue-darken-1"
              variant="text"
              @click="close"
            >
              {{ $t('Cancel') }}
            </v-btn>
            <v-btn
              color="blue-darken-1"
              variant="text"
              @click="save"
            >
              {{ $t('Save') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-dialog>

    <v-card>
      <v-card-title class="text-h6">
        {{ $t('APIKeys') }}
        <v-spacer />
        <v-btn-toggle
          v-model="status"
          class="status-toggle"
          density="compact"
          rounded="sm"
          variant="text"
          :elevation="status && status.length ? 2 : 0"
          multiple
        >
          <v-tooltip location="bottom">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                value="active"
              >
                <v-icon>check_circle</v-icon>
              </v-btn>
            </template>
            <span>{{ $t('Active') }}</span>
          </v-tooltip>
          <v-tooltip location="bottom">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                value="expired"
              >
                <v-icon>error_outline</v-icon>
              </v-btn>
            </template>
            <span>{{ $t('Expired') }}</span>
          </v-tooltip>
        </v-btn-toggle>
        <v-spacer />
        <v-text-field
          v-model="search"
          append-inner-icon="search"
          :label="$t('Search')"
          single-line
          hide-details
        />
      </v-card-title>

      <v-data-table
        v-model:page="page"
        v-model:items-per-page="itemsPerPage"
        v-model:sort-by="sortBy"
        :headers="computedHeaders"
        :items="keys"
        :items-per-page-options="rowsPerPageItems"
        class="px-2"
        :search="search"
        :loading="isLoading"
        must-sort
      >
        <template #item="{ item }">
          <tr>
            <td
              class="text-no-wrap"
              monospace
            >
              {{ item.key }}
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    size="small"
                    class="copy-icon"
                    @click="clipboardCopy(item.key)"
                  >
                    content_copy
                  </v-icon>
                </template>
                <span>{{ copyIconText }}</span>
              </v-tooltip>
            </td>
            <td>
              <v-tooltip
                v-if="!isExpired(item.expireTime)"
                location="top"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    color="primary"
                    size="small"
                  >
                    check_circle
                  </v-icon>
                </template>
                <span>{{ $t('Active') }}</span>
              </v-tooltip>
              <v-tooltip
                v-if="isExpired(item.expireTime)"
                location="top"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    color="error"
                    size="small"
                  >
                    error_outline
                  </v-icon>
                </template>
                <span>{{ $t('Expired') }}</span>
              </v-tooltip>
            </td>
            <td>{{ item.user }}</td>
            <td>
              <v-chip
                v-for="scope in item.scopes"
                :key="scope"
                size="small"
              >
                <strong>{{ scope }}</strong>&nbsp;
                <span>({{ $t('scope') }})</span>
              </v-chip>
            </td>
            <td>{{ item.text }}</td>
            <td>
              <date-time
                :value="item.expireTime"
                format="mediumDate"
              />
            </td>
            <td
              class="text-center"
            >
              {{ item.count }}
            </td>
            <td>{{ $filters.timeago(item.lastUsedTime) }}</td>
            <td
              v-if="$config.customer_views"
            >
              {{ item.customer }}
            </td>
            <td class="text-no-wrap">
              <v-btn
                v-has-perms.disable="'write:keys'"
                icon
                variant="text"
                class="btn--plain mr-0"
                @click="editItem(item)"
              >
                <v-icon
                  size="small"
                  color="grey-darken-3"
                >
                  edit
                </v-icon>
              </v-btn>
              <v-btn
                v-has-perms.disable="'admin:keys'"
                icon
                variant="text"
                class="btn--plain mx-0"
                @click="deleteItem(item)"
              >
                <v-icon
                  size="small"
                  color="grey-darken-3"
                >
                  delete
                </v-icon>
              </v-btn>
              <v-btn
                v-has-perms.disable="'admin:keys'"
                :href="`data:text/plain;base64,${toData(item)}`"
                :download="`key_${item.id}.json`"
                icon
                variant="text"
                class="btn--plain mx-0"
              >
                <v-icon
                  size="small"
                  color="grey-darken-3"
                >
                  get_app
                </v-icon>
              </v-btn>
            </td>
          </tr>
        </template>
        <template #no-data>
          <v-alert
            color="error"
            icon="warning"
          >
            <template v-if="search">
              {{ $t('SearchNoResult1') }} "{{ search }}" {{ $t('SearchNoResult2') }}
            </template>
            <template v-else>
              {{ $t('NoDisplay') }}
            </template>
          </v-alert>
        </template>
      </v-data-table>
    </v-card>

    <list-button-add
      perms="write:keys"
      @add-to-list="dialog = true"
    />
  </div>
</template>

<script>
import DateTime from './lib/DateTime.vue'
import ListButtonAdd from './lib/ListButtonAdd.vue'
import utils from '@/common/utils'
import moment from 'moment'
import i18n from '@/plugins/i18n'

export default {
  components: {
    DateTime,
    ListButtonAdd
  },
  data: vm => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'lastUsedTime', order: 'asc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    status: ['active', 'expired'],
    search: '',
    dialog: false,
    headers: [
      { title: i18n.t('APIKey'), key: 'key', sortable: false },
      // second column on the same field: the active/expired icon
      { title: '', key: 'status', value: 'expireTime' },
      { title: i18n.t('User'), key: 'user' },
      { title: i18n.t('Scopes'), key: 'scopes' },
      { title: i18n.t('Description'), key: 'text' },
      { title: i18n.t('Expires'), key: 'expireTime' },
      { title: i18n.t('Count'), key: 'count' },
      { title: i18n.t('LastUsed'), key: 'lastUsedTime' },
      { title: i18n.t('Customer'), key: 'customer' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ],
    editedId: null,
    editedItem: {
      key: '',
      user: vm.editedId ? null : vm.username(),
      text: '',
      customer: null,
      scopes: [],
      expireTime: null
    },
    menu: false,
    pickerDate: vm.defaultExpireTime(),
    defaultItem: {
      user: vm.editedId ? null : vm.username(),
      text: '',
      customer: null,
      scopes: [],
      expireTime: null
    },
    copyIconText: i18n.t('Copy')
  }),
  computed: {
    computedHeaders() {
      return this.headers.filter(h => !this.$config.customer_views ? h.key != 'customer' : true)
    },
    keys() {
      return this.$store.state.keys.keys.filter(k => !this.status || this.status.includes(this.statusFromExpireTime(k)))
    },
    users() {
      return this.$store.state.users.users.map(u => u.login)
    },
    allowedScopes() {
      return utils.getAllowedScopes(
        this.$store.getters['auth/scopes'],
        this.$store.state.perms.scopes
      )
    },
    allowedCustomers() {
      return this.$store.getters['customers/customers']
    },
    isAdmin() {
      return this.$store.getters['auth/isAdmin']
    },
    isLoading() {
      return this.$store.state.keys.isLoading
    },
    formTitle() {
      return !this.editedId ? i18n.t('NewApiKey') : i18n.t('EditApiKey')
    },
    // v-date-picker works with Date objects; the form keeps 'YYYY-MM-DD'
    pickerDateValue: {
      get() {
        return this.pickerDate ? moment(this.pickerDate, 'YYYY-MM-DD').toDate() : null
      },
      set(value) {
        this.pickerDate = value ? moment(value).format('YYYY-MM-DD') : null
        this.menu = false
      }
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    dialog(val) {
      val || this.close()
    },
    refresh(val) {
      val || this.getApiKeys()
    }
  },
  created() {
    this.getApiKeys()
    this.getUsers()
    this.getScopes()
    this.getCustomers()
  },
  methods: {
    getApiKeys() {
      this.$store.dispatch('keys/getKeys')
    },
    getUsers() {
      this.$store.dispatch('users/getUsers')
    },
    getScopes() {
      this.$store.dispatch('perms/getScopes')
    },
    getCustomers() {
      this.$store.dispatch('customers/getCustomers')
    },
    defaultExpireTime() {
      return moment().add(1, 'Year').endOf('day').toISOString().slice(0, 10)
    },
    username() {
      return this.$store.getters['auth/getUsername']
    },
    endOfDay(date) {
      let endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      return endOfDay.toISOString()
    },
    editItem(item) {
      this.editedId = item.id
      this.editedItem = Object.assign({}, item)
      this.pickerDate = item.expireTime.slice(0, 10)
      this.dialog = true
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('keys/deleteKey', item.id)
    },
    close() {
      this.dialog = false
      setTimeout(() => {
        this.editedItem = Object.assign({}, this.defaultItem)
        this.pickerDate = this.defaultExpireTime()
        this.editedId = null
      }, 300)
    },
    save() {
      if (this.editedId) {
        this.$store.dispatch('keys/updateKey', [
          this.editedId,
          {
            user: this.editedItem.user,
            scopes: this.editedItem.scopes,
            text: this.editedItem.text,
            expireTime: this.endOfDay(this.pickerDate),
            customer: this.editedItem.customer
          }
        ])
      } else {
        this.$store.dispatch(
          'keys/createKey',
          Object.assign(this.editedItem, {
            expireTime: this.endOfDay(this.pickerDate)
          })
        )
      }
      this.close()
    },
    isExpired(date) {
      return new Date().getTime() > new Date(date).getTime()
    },
    statusFromExpireTime(key) {
      return this.isExpired(key.expireTime) ? 'expired' : 'active'
    },
    clipboardCopy(text) {
      this.copyIconText = i18n.t('Copied')
      let textarea = document.createElement('textarea')
      textarea.textContent = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setTimeout(() => {
        this.copyIconText = i18n.t('Copy')
      }, 2000)
    },
    toData(item) {
      return btoa(JSON.stringify(item))
    }
  }
}
</script>

<style>
input[monospace],
td[monospace] {
  font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, Courier,
    monospace;
}

/* Vuetify 1.5 icons without a colour were rgba(0, 0, 0, 0.54) */
.api-key-list .copy-icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

/* the 1.5 search field started from the input's intrinsic width before growing */
.api-key-list .v-card-title > .v-text-field {
  flex-basis: 194px;
}

/* Vuetify 1.5 button toggle: 36px high, 40px buttons, faded when off */
.api-key-list .status-toggle .v-btn {
  min-width: 0;
  padding: 0 8px;
  opacity: 0.4;
}

.api-key-list .status-toggle .v-btn.v-btn--active {
  opacity: 1;
}

.api-key-list .status-toggle .v-btn:not(:last-child) {
  border-inline-end: 1px solid transparent;
}

.api-key-list .status-toggle .v-btn.v-btn--active:not(:last-child) {
  border-inline-end-color: rgba(0, 0, 0, 0.26);
}
</style>
