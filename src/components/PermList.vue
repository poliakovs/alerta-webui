<template>
  <div class="perm-list">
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
                    :model-value="!!editedItem.match"
                    closable
                    @click:close="editedItem.match = null"
                  >
                    <strong>{{ editedItem.match }}</strong>&nbsp;
                    <span>({{ $t('role') }})</span>
                  </v-chip>
                </v-col>
                <v-text-field
                  v-model.trim="editedItem.match"
                  :label="$t('Role')"
                  :rules="[rules.required]"
                  required
                />
                <v-col
                  cols="12"
                  sm="6"
                  md="12"
                >
                  <v-autocomplete
                    :model-value="editedItem.scopes"
                    :items="allowedScopes"
                    :label="$t('Scopes')"
                    variant="solo"
                    single-line
                    chips
                    clearable
                    persistent-clear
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
        {{ $t('Permissions') }}
        <v-spacer />
        <v-col
          cols="3"
          class="pa-0 mr-4 pt-6"
        >
          <v-autocomplete
            :model-value="wantScopes"
            :items="scopes"
            :label="$t('Scopes')"
            chips
            multiple
            @update:model-value="wantScopes = $event || []"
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
        :items="filteredPerms"
        :items-per-page-options="rowsPerPageItems"
        class="px-2"
        :search="search"
        :loading="isLoading"
        must-sort
      >
        <template #item="{ item }">
          <tr>
            <td>
              <v-chip size="small">
                <strong>{{ item.match }}</strong>&nbsp;
                <span>({{ $t('role') }})</span>
              </v-chip>
              <v-tooltip
                v-if="systemRoles.includes(item.match)"
                location="top"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    class="perm-list__icon"
                    size="small"
                  >
                    lock
                  </v-icon>
                </template>
                <span>{{ $t('SystemRole') }}</span>
              </v-tooltip>
            </td>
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
            <td class="text-no-wrap">
              <v-btn
                v-has-perms.disable="'admin:perms'"
                icon
                variant="text"
                class="btn--plain mr-0"
                :disabled="systemRoles.includes(item.match)"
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
                v-has-perms.disable="'admin:perms'"
                icon
                variant="text"
                class="btn--plain mx-0"
                :disabled="systemRoles.includes(item.match)"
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
            <template v-if="perms.length">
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
      perms="admin:perms"
      @add-to-list="dialog = true"
    />
  </div>
</template>

<script>
import ListButtonAdd from './lib/ListButtonAdd.vue'
import i18n from '@/plugins/i18n'
import utils from '@/common/utils'

export default {
  components: {
    ListButtonAdd
  },
  data: () => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'match', order: 'asc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    search: '',
    systemRoles: ['admin', 'user', 'guest'],
    wantScopes: [],
    dialog: false,
    headers: [
      { title: i18n.t('Role'), key: 'match' },
      { title: i18n.t('Scopes'), key: 'scopes' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ],
    editedId: null,
    editedItem: {
      match: '',
      scopes: []
    },
    defaultItem: {
      match: '',
      scopes: []
    },
    rules: {
      required: v => !!v || i18n.t('Required')
    }
  }),
  computed: {
    perms() {
      return this.$store.state.perms.permissions
    },
    filteredPerms() {
      if (!this.wantScopes.length) return this.perms
      return this.perms.filter(item => item.scopes.some(x => this.wantScopes.includes(x)))
    },
    scopes() {
      return this.$store.state.perms.scopes
    },
    allowedScopes() {
      if (!this.$store.getters.getConfig('auth_required')) {
        return [...this.$store.state.perms.scopes].sort()
      }
      return utils.getAllowedScopes(
        this.$store.getters['auth/scopes'],
        this.$store.state.perms.scopes
      )
    },
    isLoading() {
      return this.$store.state.perms.isLoading
    },
    formTitle() {
      return !this.editedId ? i18n.t('NewPermission') : i18n.t('EditPermission')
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
      val || this.getPerms()
    }
  },
  created() {
    this.getPerms()
    this.getScopes()
  },
  methods: {
    getPerms() {
      this.$store.dispatch('perms/getPerms')
    },
    getScopes() {
      this.$store.dispatch('perms/getScopes')
    },
    filterByScopes(scopes) {
      this.wantScopes = scopes
    },
    editItem(item) {
      this.editedId = item.id
      this.editedItem = {
        ...item,
        scopes: [...(item.scopes || [])]
      }
      this.dialog = true
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('perms/deletePerm', item.id)
    },
    close() {
      this.dialog = false
      setTimeout(() => {
        this.$refs.form?.reset()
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
        this.$store.dispatch('perms/updatePerm', [
          this.editedId,
          {
            match: this.editedItem.match, // role
            scopes: this.editedItem.scopes
          }
        ])
      } else {
        this.$store.dispatch('perms/createPerm', this.editedItem)
      }
      this.close()
    }
  }
}
</script>

<style scoped>
/* Vuetify 1.5 colour for icons outside buttons */
.perm-list__icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

/* chips inside the select fields keep the 32px Vuetify 1.5 size */
.v-field .v-chip {
  --v-chip-height: 32px;
}
</style>
