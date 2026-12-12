<template>
  <div class="user-list">
    <v-dialog
      v-model="dialog"
      max-width="500px"
    >
      <v-form
        ref="form"
        autocomplete="off"
      >
        <v-card>
          <v-card-title>
            <span class="text-h5">
              {{ formTitle }}
            </span>
          </v-card-title>

          <v-card-text>
            <v-container>
              <v-row dense>
                <v-col
                  cols="12"
                  sm="6"
                  md="9"
                >
                  <v-text-field
                    v-model.trim="editedItem.name"
                    :disabled="!isBasicAuth"
                    :label="$t('Name')"
                    :rules="[rules.required]"
                    required
                  />
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                  md="3"
                >
                  <v-switch
                    v-model="editedItem.status"
                    class="mt-3"
                    true-value="active"
                    false-value="inactive"
                    :label="$t('Active')"
                  />
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                  md="9"
                >
                  <v-text-field
                    v-model.trim="editedItem.login"
                    :disabled="!isBasicAuth"
                    :label="$t('Login')"
                    :rules="[rules.required]"
                    required
                  />
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                  md="9"
                >
                  <v-text-field
                    v-model.trim="editedItem.email"
                    :disabled="!isBasicAuth"
                    :label="$t('Email')"
                    :rules="[rules.required]"
                    required
                  />
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                  md="3"
                >
                  <v-checkbox
                    v-model="editedItem.email_verified"
                    class="mt-3"
                    :label="$t('Verified')"
                  />
                </v-col>

                <v-col
                  cols="12"
                  sm="6"
                >
                  <v-text-field
                    v-show="isBasicAuth"
                    v-model="editedItem.password"
                    :append-inner-icon="showPassword ? 'visibility_off' : 'visibility'"
                    :rules="isBasicAuth ? [rules.min] : []"
                    :type="showPassword ? 'text' : 'password'"
                    name="input-10-2"
                    :label="$t('Password')"
                    autocomplete="new-password"
                    @click:append-inner="showPassword = !showPassword"
                  />
                  <v-text-field
                    v-show="!isBasicAuth"
                    disabled
                    append-inner-icon="visibility"
                    :label="$t('Password')"
                  />
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                >
                  <v-text-field
                    v-show="isBasicAuth"
                    :append-inner-icon="showPassword ? 'visibility_off' : 'visibility'"
                    :rules="isBasicAuth ? [rules.passwordMatch] : []"
                    :type="showPassword ? 'text' : 'password'"
                    name="input-10-2"
                    :label="$t('ConfirmPassword')"
                    :model-value="editedItem.confirmPassword"
                    autocomplete="new-password"
                    @click:append-inner="showPassword = !showPassword"
                  />
                  <v-text-field
                    v-show="!isBasicAuth"
                    disabled
                    append-inner-icon="visibility"
                    :label="$t('ConfirmPassword')"
                  />
                </v-col>

                <v-col
                  cols="12"
                  sm="6"
                  md="12"
                >
                  <v-select
                    v-model="userGroups"
                    :items="allGroups"
                    :label="$t('Groups')"
                    item-title="name"
                    item-value="id"
                    variant="solo"
                    single-line
                    chips
                    multiple
                    :disabled="!editedId"
                  >
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        size="default"
                        closable
                      >
                        <strong>{{ item.title }}</strong>&nbsp;
                        <span>({{ $t('Group') }})</span>
                      </v-chip>
                    </template>
                  </v-select>
                </v-col>

                <v-col
                  cols="12"
                  sm="6"
                  md="12"
                >
                  <v-autocomplete
                    :model-value="editedItem.roles"
                    :items="allowedRoles"
                    :label="$t('Roles')"
                    variant="solo"
                    single-line
                    chips
                    clearable
                    persistent-clear
                    multiple
                    @update:model-value="editedItem.roles = $event || []"
                  >
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        size="default"
                        closable
                      >
                        <strong>{{ item.raw }}</strong>&nbsp;
                        <span>({{ $t('role') }})</span>
                      </v-chip>
                    </template>
                  </v-autocomplete>
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                  md="12"
                >
                  <v-text-field
                    v-model.trim="editedItem.text"
                    :label="$t('Comment')"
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
              @click="validate"
            >
              {{ $t('Save') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-dialog>

    <v-card>
      <v-card-title class="text-h6">
        {{ $t('Users') }}
        <v-spacer />
        <v-btn-toggle
          v-model="status"
          class="user-list__status"
          :elevation="status.length ? 2 : 0"
          rounded="sm"
          density="compact"
          divided
          multiple
        >
          <v-btn
            value="active"
            variant="text"
            min-width="0"
            class="px-2"
          >
            <v-icon>check_circle</v-icon>
            <v-tooltip
              activator="parent"
              location="bottom"
            >
              {{ $t('Active') }}
            </v-tooltip>
          </v-btn>
          <v-btn
            value="inactive"
            variant="text"
            min-width="0"
            class="px-2"
          >
            <v-icon>block</v-icon>
            <v-tooltip
              activator="parent"
              location="bottom"
            >
              {{ $t('Inactive') }}
            </v-tooltip>
          </v-btn>
        </v-btn-toggle>
        <v-spacer />
        <v-col
          cols="3"
          class="pa-0 mr-4 pt-6"
        >
          <v-autocomplete
            :model-value="wantRoles"
            :items="allowedRoles"
            :label="$t('Roles')"
            chips
            multiple
            @update:model-value="wantRoles = $event || []"
          >
            <template #chip="{ props, item }">
              <v-chip
                v-bind="props"
                size="default"
                closable
              >
                <strong>{{ item.raw }}</strong>&nbsp;
                <span>({{ $t('role') }})</span>
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col
          cols="6"
          class="pa-0"
        >
          <v-text-field
            v-model="search"
            append-inner-icon="search"
            :label="$t('Search')"
            single-line
            hide-details
          />
        </v-col>
      </v-card-title>

      <v-data-table
        v-model:page="page"
        v-model:items-per-page="itemsPerPage"
        v-model:sort-by="sortBy"
        :headers="headers"
        :items="filteredUsers"
        :items-per-page-options="rowsPerPageItems"
        class="px-2"
        :search="search"
        :loading="isLoading"
        must-sort
      >
        <template #item="{ item }">
          <tr>
            <td>{{ item.name }}</td>
            <td class="text-center">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    class="user-list__icon"
                    :color="item.status == 'active' ? 'primary' : undefined"
                    @click="toggleUserStatus(item)"
                  >
                    {{ item.status === 'active' ? 'toggle_on' : 'toggle_off' }}
                  </v-icon>
                </template>
                <span>{{ $filters.capitalize(item.status) }}</span>
              </v-tooltip>
            </td>
            <td>{{ item.login }}</td>
            <td>{{ item.email }}</td>
            <td class="text-center">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    class="user-list__icon"
                    @click="toggleEmailVerified(item)"
                  >
                    {{ item.email_verified ? 'check_box' : 'check_box_outline_blank' }}
                  </v-icon>
                </template>
                <span>
                  {{ item.email_verified ? $t('EmailVerified') : $t('EmailNotVerified') }}
                </span>
              </v-tooltip>
            </td>
            <td>
              <v-chip
                v-for="role in item.roles"
                :key="role"
              >
                <strong>{{ role }}</strong>&nbsp;
                <span>({{ $t('role') }})</span>
              </v-chip>
            </td>
            <td class="text-right">
              <date-time
                :value="item.createTime"
                format="mediumDate"
              />
            </td>
            <td class="text-right">
              <date-time
                v-if="item.lastLogin"
                :value="item.lastLogin"
                format="mediumDate"
              />
            </td>
            <td class="text-right">
              {{ item.text }}
            </td>
            <td class="text-no-wrap">
              <v-btn
                v-has-perms.disable="'admin:users'"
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
                v-has-perms.disable="'admin:users'"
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
            </td>
          </tr>
        </template>
        <template #no-data>
          <v-alert
            color="error"
            icon="warning"
          >
            <template v-if="users.length">
              {{ $t('SearchNoResult1') }} "{{ search }}" {{ $t('SearchNoResult2') }}.
            </template>
            <template v-else>
              {{ $t('NoDisplay') }}
            </template>
          </v-alert>
        </template>
      </v-data-table>
    </v-card>

    <list-button-add
      v-show="isBasicAuth"
      perms="admin:users"
      @add-to-list="dialog = true"
    />
  </div>
</template>

<script>
import DateTime from './lib/DateTime.vue'
import ListButtonAdd from './lib/ListButtonAdd.vue'
import i18n from '@/plugins/i18n'

export default {
  components: {
    DateTime,
    ListButtonAdd
  },
  data: vm => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'name', order: 'asc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    status: ['active', 'inactive'],
    search: '',
    wantRoles: [],
    dialog: false,
    headers: [
      { title: i18n.t('Name'), key: 'name' },
      { title: i18n.t('Status'), key: 'status' },
      { title: i18n.t('Login'), key: 'login' },
      { title: i18n.t('Email'), key: 'email' },
      { title: i18n.t('VerifiedOrNot'), key: 'email_verified' },
      { title: i18n.t('Roles'), key: 'roles' },
      { title: i18n.t('Created'), key: 'createTime' },
      { title: i18n.t('LastLogin'), key: 'lastLogin' },
      { title: i18n.t('Comment'), key: 'text' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ],
    editedId: null,
    editedItem: {
      name: '',
      status: 'active',
      login: '',
      email: '',
      email_verified: false,
      password: '',
      confirmPassword: '',
      roles: [],
      text: ''
    },
    editedGroups: null,
    defaultItem: {
      name: '',
      status: 'active',
      login: '',
      email: '',
      email_verified: false,
      password: '',
      confirmPassword: '',
      roles: [],
      text: ''
    },
    showPassword: false,
    rules: {
      required: v => !!v || i18n.t('Required'),
      min: v => (vm.editedId && v == null) || (v && v.length >= 6) || i18n.t('Min6Char'),
      passwordMatch: v =>
        (vm.editedId && v == null) || (v && v == vm.editedItem.password) || i18n.t('PasswordNotMatch')
    }
  }),
  computed: {
    isBasicAuth() {
      return this.$config.provider == 'basic'
    },
    users() {
      return this.$store.state.users.users.filter(u => !this.status || this.status.includes(u.status))
    },
    filteredUsers() {
      if (!this.wantRoles.length) return this.users
      return this.users.filter(u => u.roles.some(x => this.wantRoles.includes(x)))
    },
    allGroups() {
      return this.$store.state.groups.groups
    },
    userGroups: {
      get() {
        // the user's current groups until the selection is edited
        return this.editedGroups || this.$store.state.users.groups
      },
      set(value) {
        this.editedGroups = value
      }
    },
    allowedRoles() {
      return this.$store.getters['perms/roles']
    },
    isLoading() {
      return this.$store.state.users.isLoading
    },
    formTitle() {
      return !this.editedId ? i18n.t('NewUser') : i18n.t('EditUser')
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
      val || this.getUsers()
    }
  },
  created() {
    this.getUsers()
    this.getGroups()
    this.getPerms()
    this.editedItem = Object.assign({}, this.defaultItem)
  },
  methods: {
    getUsers() {
      this.$store.dispatch('users/getUsers')
    },
    getGroups() {
      this.$store.dispatch('groups/getGroups')
    },
    getUserGroups(userId) {
      this.$store.dispatch('users/getUserGroups', userId)
    },
    getPerms() {
      this.$store.dispatch('perms/getPerms')
    },
    filterByRoles(roles) {
      this.wantRoles = roles
    },
    toggleUserStatus(item) {
      this.$store.dispatch('users/setUserStatus', [
        item.id,
        item.status === 'active' ? 'inactive' : 'active'
      ])
    },
    toggleEmailVerified(item) {
      this.$store.dispatch('users/setEmailVerified', [
        item.id,
        !item.email_verified
      ])
    },
    editItem(item) {
      this.editedId = item.id
      this.editedItem = Object.assign({}, item)
      this.getUserGroups(item.id)
      this.editedGroups = null
      this.$refs.form?.resetValidation()
      this.dialog = true
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('users/deleteUser', item.id)
    },
    close() {
      this.dialog = false
      setTimeout(() => {
        this.$refs.form?.resetValidation()
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedId = null
      }, 300)
    },
    async validate() {
      const { valid } = await this.$refs.form.validate()
      if (valid) {
        this.$refs.form.resetValidation()
        this.save()
      }
    },
    save() {
      if (this.editedId) {
        this.$store.dispatch('users/updateUser', [
          this.editedId,
          {
            name: this.editedItem.name,
            email: this.editedItem.email,
            password: this.editedItem.password,
            status: this.editedItem.status,
            roles: this.editedItem.roles,
            text: this.editedItem.text,
            email_verified: this.editedItem.email_verified
          }
        ])
        if (this.editedGroups) {
          const currentGroups = this.$store.state.users.groups.map(g => g.id)
          const addedGroups = this.editedGroups.filter(g => !currentGroups.includes(g))
          const removedGroups = currentGroups.filter(g => !this.editedGroups.includes(g))
          addedGroups.map(groupId => this.$store.dispatch('groups/addUserToGroup', [groupId, this.editedId]))
          removedGroups.map(groupId => this.$store.dispatch('groups/removeUserFromGroup', [groupId, this.editedId]))
        }
      } else {
        this.$store.dispatch('users/createUser', this.editedItem)
      }
      this.close()
    }
  }
}
</script>

<style scoped>
/* Vuetify 1.5 dimmed the unselected buttons of a v-btn-toggle */
.user-list__status .v-btn:not(.v-btn--active) {
  opacity: 0.4;
}

/* Vuetify 1.5 colour for icons outside buttons */
.user-list__icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

/* chips inside the select fields keep the 32px Vuetify 1.5 size */
.v-field .v-chip {
  --v-chip-height: 32px;
}
</style>
