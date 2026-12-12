<template>
  <div>
    <v-dialog
      v-model="listbox"
      max-width="500px"
    >
      <v-form ref="usersForm">
        <v-card>
          <v-card-title>
            <span class="text-h5">
              {{ $t('AddRemoveUsers') }}
            </span>
          </v-card-title>

          <v-card-text>
            <v-container>
              <v-row dense>
                <v-col cols="9">
                  <v-autocomplete
                    v-model="selected"
                    :disabled="isLoading"
                    :items="allUsers"
                    autofocus
                    variant="filled"
                    chips
                    :label="$t('Addusers')"
                    item-title="name"
                    item-value="id"
                    @update:model-value="addUser"
                  >
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        size="default"
                        closable
                        @click:close="removeUser(item.raw.id)"
                      >
                        <v-icon>person</v-icon>
                        {{ item.raw.name }}
                      </v-chip>
                    </template>
                    <template #item="{ props, item }">
                      <v-list-item
                        v-bind="props"
                        :subtitle="item.raw.email"
                      >
                        <template #prepend>
                          <v-avatar>
                            <v-icon>person</v-icon>
                          </v-avatar>
                        </template>
                      </v-list-item>
                    </template>
                  </v-autocomplete>
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>

          <v-card-title class="pt-6">
            <div>
              <div class="text-h5">
                {{ groupName }}
              </div>
              <span>{{ $t('UsersInGroup') }}</span>
            </div>
          </v-card-title>

          <v-list class="group-users">
            <v-list-item
              v-for="item in groupUsers"
              :key="item.id"
              :title="item.name"
              :subtitle="item.login"
              @click="removeUser(item.id)"
            >
              <template #prepend>
                <v-avatar>
                  <v-icon>person</v-icon>
                </v-avatar>
              </template>
              <template #append>
                <v-icon>
                  {{ item.status == 'active' ? 'remove_circle' : 'remove_circle_outline' }}
                </v-icon>
              </template>
            </v-list-item>
          </v-list>

          <v-card-actions>
            <v-spacer />
            <v-btn
              color="blue-darken-1"
              variant="text"
              @click="close"
            >
              Close
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-dialog>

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
                <v-col
                  cols="12"
                  sm="6"
                  md="12"
                >
                  <v-chip
                    :model-value="!!editedItem.name"
                    closable
                    @click:close="editedItem.name = null"
                  >
                    <strong>{{ editedItem.name }}</strong>&nbsp;
                    <span>({{ $t('group') }})</span>
                  </v-chip>
                </v-col>
                <v-text-field
                  v-model.trim="editedItem.name"
                  :label="$t('Group')"
                  :rules="[rules.required]"
                  required
                />
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.text"
                    :label="$t('Description')"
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
        {{ $t('Groups') }}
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
        :headers="headers"
        :items="groups"
        :items-per-page-options="rowsPerPageItems"
        class="px-2"
        :search="search"
        :loading="isLoading"
        must-sort
      >
        <template #item="{ item }">
          <tr>
            <td>{{ item.name }}</td>
            <td class="text-left">
              {{ item.text }}
            </td>
            <td>
              {{ item.count }}
            </td>
            <td class="text-no-wrap">
              <v-btn
                v-has-perms.disable="'admin:groups'"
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
                v-has-perms.disable="'admin:groups'"
                icon
                variant="text"
                class="btn--plain mr-0"
                @click="addRemoveUsers(item)"
              >
                <v-icon
                  size="small"
                  color="grey-darken-3"
                >
                  person_add
                </v-icon>
              </v-btn>
              <v-btn
                v-has-perms.disable="'admin:groups'"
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
            <template v-if="groups.length">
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
      v-show="isBasicAuth"
      perms="admin:groups"
      @add-to-list="dialog = true"
    />
  </div>
</template>

<script>
import ListButtonAdd from './lib/ListButtonAdd.vue'
import i18n from '@/plugins/i18n'

export default {
  components: {
    ListButtonAdd
  },
  data: () => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'name', order: 'asc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    search: '',
    dialog: false,
    headers: [
      { title: i18n.t('Name'), key: 'name' },
      { title: i18n.t('Description'), key: 'text' },
      { title: i18n.t('NumberUsers'), key: 'count' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ],
    editedId: null,
    editedItem: {
      name: null,
      text: ''
    },
    defaultItem: {
      name: null,
      text: ''
    },
    rules: {
      required: v => !!v || i18n.t('Required')
    },
    groupId: null,
    groupName: '',
    listbox: false,
    selected: null
  }),
  computed: {
    isBasicAuth() {
      return this.$config.provider == 'basic'
    },
    groups() {
      return this.$store.state.groups.groups
    },
    groupUsers() {
      return this.$store.state.groups.users
    },
    allUsers() {
      return this.$store.state.users.users
    },
    isLoading() {
      return this.$store.state.groups.isLoading
    },
    formTitle() {
      return !this.editedId ? i18n.t('NewGroup') : i18n.t('EditGroup')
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
      val || this.getGroups()
    }
  },
  created() {
    this.getUsers()
    this.getGroups()
  },
  methods: {
    getUsers() {
      this.$store.dispatch('users/getUsers')
    },
    getGroups() {
      this.$store.dispatch('groups/getGroups')
    },
    getGroupUsers(groupId) {
      this.$store.dispatch('groups/getGroupUsers', groupId)
    },
    editItem(item) {
      this.editedId = item.id
      this.editedItem = Object.assign({}, item)
      this.dialog = true
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('groups/deleteGroup', item.id)
    },
    close() {
      this.dialog = false
      this.listbox = false
      setTimeout(() => {
        this.$refs.form?.reset()
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedId = null
        this.groupId = null
        this.groupName = ''
        this.$store.dispatch('groups/clearGroupUsers')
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
        this.$store.dispatch('groups/updateGroup', [
          this.editedId,
          {
            name: this.editedItem.name,
            text: this.editedItem.text
          }
        ])
      } else {
        this.$store.dispatch('groups/createGroup', this.editedItem)
      }
      this.close()
    },
    addRemoveUsers(item) {
      this.groupId = item.id
      this.groupName = item.name
      this.getGroupUsers(this.groupId)
      this.listbox = true
    },
    addUser(userId) {
      if (!userId) return
      this.$store.dispatch('groups/addUserToGroup', [this.groupId, userId])
      setTimeout(() => {
        this.selected = null
      }, 300)
    },
    removeUser(userId) {
      this.$store.dispatch('groups/removeUserFromGroup', [this.groupId, userId])
    }
  }
}
</script>

<style scoped>
.group-users {
  height: 400px;
  overflow-y: auto;
}
</style>
