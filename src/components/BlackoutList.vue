<template>
  <div class="blackout-list">
    <v-dialog
      v-model="dialog"
      max-width="540px"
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
                  v-if="$config.customer_views"
                  cols="12"
                >
                  <v-select
                    v-model="editedItem.customer"
                    :items="allowedCustomers"
                    :label="$t('Customer')"
                    clearable
                  />
                </v-col>
                <v-col cols="12">
                  <v-select
                    v-model="editedItem.environment"
                    :items="allowedEnvironments"
                    :label="$t('Environment')"
                    :rules="[rules.required]"
                    required
                  />
                </v-col>

                <v-col cols="4">
                  <v-menu
                    v-model="menu1"
                    :close-on-content-click="false"
                    location="bottom start"
                    :offset="[0, -40]"
                    transition="scale-transition"
                    min-width="290px"
                  >
                    <template #activator="{ props }">
                      <v-text-field
                        v-bind="props"
                        v-model="editedItem.period.startDate"
                        :label="$t('StartDate')"
                        prepend-icon="event"
                      />
                    </template>
                    <v-date-picker
                      v-model="startDate"
                      color="accent"
                      control-variant="modal"
                      hide-header
                    />
                  </v-menu>
                </v-col>

                <v-col cols="2">
                  <v-combobox
                    v-model="editedItem.period.startTime"
                    class="blackout-time"
                    :items="times"
                  />
                </v-col>
                <v-col cols="2">
                  <v-combobox
                    v-model="editedItem.period.endTime"
                    class="blackout-time"
                    :items="times"
                  />
                </v-col>

                <v-col cols="4">
                  <v-menu
                    v-model="menu2"
                    :close-on-content-click="false"
                    location="bottom start"
                    :offset="[0, -40]"
                    transition="scale-transition"
                    min-width="290px"
                  >
                    <template #activator="{ props }">
                      <v-text-field
                        v-bind="props"
                        v-model="editedItem.period.endDate"
                        :label="$t('EndDate')"
                      />
                    </template>
                    <v-date-picker
                      v-model="endDate"
                      color="accent"
                      control-variant="modal"
                      hide-header
                    />
                  </v-menu>
                </v-col>

                <v-col cols="12">
                  <v-combobox
                    v-model="editedItem.service"
                    :items="currentServices"
                    :menu-props="{ maxHeight: 400 }"
                    :label="$t('Service')"
                    chips
                    multiple
                    :hint="$t('ChooseService')"
                    persistent-hint
                  >
                    <!-- full-size chips, as in Vuetify 1.5 (v3 defaults to small) -->
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        size="default"
                      >
                        {{ item.title }}
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.resource"
                    :label="$t('Resource')"
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.event"
                    :label="$t('Event')"
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.group"
                    :label="$t('Group')"
                  />
                </v-col>

                <v-col cols="12">
                  <v-combobox
                    v-model="editedItem.tags"
                    :items="currentTags"
                    :label="$t('Tags')"
                    multiple
                    chips
                  >
                    <template #chip="{ props, item }">
                      <v-chip
                        v-bind="props"
                        :label="true"
                        size="small"
                      >
                        <v-icon start>
                          label
                        </v-icon>{{ item.raw }}
                      </v-chip>
                    </template>
                  </v-combobox>
                </v-col>

                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.origin"
                    :label="$t('Origin')"
                  />
                </v-col>

                <v-col cols="12">
                  <v-text-field
                    v-model.trim="editedItem.text"
                    :label="$t('Reason')"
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
        {{ $t('Blackouts') }}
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
                <v-icon>notifications_paused</v-icon>
              </v-btn>
            </template>
            <span>{{ $t('Active') }}</span>
          </v-tooltip>
          <v-tooltip location="bottom">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                value="pending"
              >
                <v-icon>schedule</v-icon>
              </v-btn>
            </template>
            <span>{{ $t('Pending') }}</span>
          </v-tooltip>
          <v-tooltip location="bottom">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                value="expired"
              >
                <v-icon>block</v-icon>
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
        :items="blackouts"
        :items-per-page-options="rowsPerPageItems"
        class="px-2"
        :search="search"
        :loading="isLoading"
        must-sort
      >
        <template #item="{ item }">
          <tr>
            <td>
              <v-tooltip
                v-if="onlyEnvironment(item)"
                location="top"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    color="red"
                    size="small"
                  >
                    report_problem
                  </v-icon>
                </template>
                {{ $t('WholeEnvironment') }}
              </v-tooltip>
              <v-tooltip
                v-if="onlyOrigin(item)"
                location="top"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    color="red"
                    size="small"
                  >
                    report_problem
                  </v-icon>
                </template>
                {{ $t('AllOrigin') }}
              </v-tooltip>
            </td>
            <td
              v-if="$config.customer_views"
            >
              {{ item.customer }}
            </td>
            <td>{{ item.environment }}</td>
            <td>
              <v-chip
                v-for="service in item.service"
                :key="service"
                variant="outlined"
                color="grey"
                size="small"
              >
                {{ service }}
              </v-chip>
            </td>
            <td>{{ item.resource }}</td>
            <td>{{ item.event }}</td>
            <td>{{ item.group }}</td>
            <td>
              <v-chip
                v-for="tag in item.tags"
                :key="tag"
                :label="true"
                size="small"
              >
                <v-icon start>
                  label
                </v-icon>{{ tag }}
              </v-chip>
            </td>
            <td>{{ item.origin }}</td>
            <td class="text-right">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-icon
                    v-if="item.status == 'pending'"
                    v-bind="props"
                    class="status-icon"
                    size="small"
                  >
                    schedule
                  </v-icon>
                  <v-icon
                    v-if="item.status == 'active'"
                    v-bind="props"
                    color="primary"
                    size="small"
                  >
                    notifications_paused
                  </v-icon>
                  <v-icon
                    v-if="item.status == 'expired'"
                    v-bind="props"
                    class="status-icon"
                    size="small"
                  >
                    block
                  </v-icon>
                </template>
                {{ $filters.capitalize(item.status) }}
              </v-tooltip>
            </td>
            <td class="text-left">
              <date-time
                :value="item.startTime"
                format="mediumDate"
              />
            </td>
            <td class="text-left">
              <date-time
                :value="item.endTime"
                format="mediumDate"
              />
            </td>
            <td
              class="text-left text-no-wrap"
            >
              {{ $filters.until(item.endTime) }}
            </td>
            <td class="text-left">
              {{ item.user }}
            </td>
            <td class="text-left">
              {{ item.text }}
            </td>
            <td class="text-no-wrap">
              <v-btn
                v-has-perms.disable="'write:blackouts'"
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
                v-has-perms.disable="'write:blackouts'"
                icon
                variant="text"
                class="btn--plain mx-0"
                @click="copyItem(item)"
              >
                <v-icon
                  size="small"
                  color="grey-darken-3"
                >
                  content_copy
                </v-icon>
              </v-btn>
              <v-btn
                v-has-perms.disable="'write:blackouts'"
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
      perms="write:blackouts"
      @add-to-list="dialog = true"
    />
  </div>
</template>

<script>
import DateTime from './lib/DateTime.vue'
import ListButtonAdd from './lib/ListButtonAdd.vue'
import moment from 'moment'
import i18n from '@/plugins/i18n'

export default {
  components: {
    DateTime,
    ListButtonAdd
  },
  data: () => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'startTime', order: 'asc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    status: ['active', 'pending', 'expired'],
    search: '',
    dialog: false,
    headers: [
      { title: '', key: 'icons' },
      { title: i18n.t('Customer'), key: 'customer' },
      { title: i18n.t('Environment'), key: 'environment' },
      { title: i18n.t('Service'), key: 'service' },
      { title: i18n.t('Resource'), key: 'resource' },
      { title: i18n.t('Event'), key: 'event' },
      { title: i18n.t('Group'), key: 'group' },
      { title: i18n.t('Tags'), key: 'tags' },
      { title: i18n.t('Origin'), key: 'origin' },
      { title: '', key: 'status' },
      { title: i18n.t('Start'), key: 'startTime' },
      { title: i18n.t('End'), key: 'endTime' },
      { title: i18n.t('Expires'), key: 'remaining' },
      { title: i18n.t('User'), key: 'user' },
      // { title: 'Created', key: 'createTime' }, FIXME
      { title: i18n.t('Reason'), key: 'text' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ],
    editedId: null,
    editedItem: {
      customer: null,
      environment: null,
      service: [],
      resource: null,
      event: null,
      group: null,
      tags: [],
      origin: null,
      period: {
        startDate: null,
        startTime: null,
        endDate: null,
        endTime: null
      },
      text: ''
    },
    menu1: false,
    menu2: false,
    defaultItem: {
      customer: null,
      environment: null,
      service: [],
      resource: null,
      event: null,
      group: null,
      tags: [],
      origin: null,
      period: {
        startDate: null,
        startTime: null,
        endDate: null,
        endTime: null
      },
      text: ''
    },
    rules: {
      required: v => !!v || i18n.t('Required')
    }
  }),
  computed: {
    blackouts() {
      // copies, so the store state is not mutated outside a mutation
      return this.$store.state.blackouts.blackouts
        .filter(b => !this.status || this.status.includes(b.status))
        .map(b => {
          let s = moment(b.startTime)
          let e = moment(b.endTime)
          return Object.assign({}, b, {
            period: {
              startDate: s.format('YYYY-MM-DD'),
              startTime: s.format('HH:mm'),
              endDate: e.format('YYYY-MM-DD'),
              endTime: e.format('HH:mm')
            }
          })
        })
    },
    computedHeaders() {
      return this.headers.filter(h => !this.$config.customer_views ? h.key != 'customer' : true)
    },
    allowedCustomers() {
      return this.$store.getters['customers/customers']
    },
    allowedEnvironments() {
      return this.$store.getters['alerts/environments']()
    },
    currentServices() {
      return this.$store.getters['alerts/services']
    },
    currentTags() {
      return this.$store.getters['alerts/tags']
    },
    isLoading() {
      return this.$store.state.blackouts.isLoading
    },
    formTitle() {
      return !this.editedId ? i18n.t('NewBlackout') : i18n.t('EditBlackout')
    },
    // v-date-picker works with Date objects; the form keeps 'YYYY-MM-DD'
    startDate: {
      get() {
        return this.toPickerDate(this.editedItem.period.startDate)
      },
      set(value) {
        this.editedItem.period.startDate = this.fromPickerDate(value)
        this.menu1 = false
      }
    },
    endDate: {
      get() {
        return this.toPickerDate(this.editedItem.period.endDate)
      },
      set(value) {
        this.editedItem.period.endDate = this.fromPickerDate(value)
        this.menu2 = false
      }
    },
    blackoutStartNow() {
      return this.$store.getters.getPreference('blackoutStartNow')
    },
    blackoutPeriod() {
      return (
        (this.$store.getters.getPreference('blackoutPeriod') ||
          this.$store.getters.getConfig('blackouts').duration)
      )
    },
    times() {
      return Array.from(
        {
          length: (24 * 60) / 15
        },
        (v, i) => {
          let h = Math.floor((i * 15) / 60)
          let m = i * 15 - h * 60
          return ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2)
        }
      )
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
      if (!val) return
      this.getBlackouts()
      this.getCustomers()
      this.getEnvironments()
      this.getServices()
      this.getTags()
    }
  },
  created() {
    this.getBlackouts()
    this.getCustomers()
    this.getEnvironments()
    this.getServices()
    this.getTags()
    this.editedItem = Object.assign({}, this.defaultItem)
    this.editedItem.period = this.defaultTimes()
  },
  methods: {
    getBlackouts() {
      this.$store.dispatch('blackouts/getBlackouts')
    },
    getCustomers() {
      this.$store.dispatch('customers/getCustomers')
    },
    getEnvironments() {
      this.$store.dispatch('alerts/getEnvironments')
    },
    getServices() {
      this.$store.dispatch('alerts/getServices')
    },
    getTags() {
      this.$store.dispatch('alerts/getTags')
    },
    toPickerDate(date) {
      const m = moment(date, 'YYYY-MM-DD', true)
      return m.isValid() ? m.toDate() : null
    },
    fromPickerDate(date) {
      return date ? moment(date).format('YYYY-MM-DD') : null
    },
    getBlackoutTime(date) {
      if (this.blackoutStartNow) {
        return moment(date)
      }
      // return soonest 15 minute interval
      return moment(
        new Date(
          Math.ceil(date.getTime() / 1000 / 60 / 15) * 1000 * 60 * 15
        ).toISOString()
      )
    },
    defaultTimes() {
      let now = new Date()
      let start = this.getBlackoutTime(now)
      now.setTime(now.getTime() + this.blackoutPeriod * 1000)
      let end = this.getBlackoutTime(now)

      return {
        startDate: start.format('YYYY-MM-DD'),
        startTime: start.format('HH:mm'),
        endDate: end.format('YYYY-MM-DD'),
        endTime: end.format('HH:mm')
      }
    },
    toISODate(date, time) {
      return new Date(date + ' ' + time).toISOString()
    },
    blackoutAttributes(blackout) {
      const alertAttr = ['environment', 'service', 'resource', 'event', 'group', 'tags', 'origin']
      return Object.entries(blackout)
        .filter(([_, v]) => (!Array.isArray(v) && !!v) || (Array.isArray(v) && v.length))
        .filter(b => alertAttr.includes(b[0]))
        .reduce((a, [k, _]) => a.concat(k), [])
    },
    onlyEnvironment(blackout) {
      return JSON.stringify(this.blackoutAttributes(blackout)) === JSON.stringify(['environment'])
    },
    onlyOrigin(blackout) {
      return JSON.stringify(this.blackoutAttributes(blackout)) === JSON.stringify(['environment', 'origin'])
    },
    editItem(item) {
      this.editedId = item.id
      this.editedItem = Object.assign({}, item, { period: Object.assign({}, item.period) })
      this.dialog = true
    },
    copyItem(item) {
      this.editedItem = Object.assign({}, item)
      this.editedItem.period = this.defaultTimes()
      this.editedId = null
      this.dialog = true
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('blackouts/deleteBlackout', item.id)
    },
    close() {
      this.dialog = false
      setTimeout(() => {
        // the dialog content (and the form) is unmounted once it has closed
        this.$refs.form && this.$refs.form.resetValidation()
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedItem.period = this.defaultTimes()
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
        this.$store.dispatch('blackouts/updateBlackout', [
          this.editedId,
          {
            customer: this.editedItem.customer,
            environment: this.editedItem.environment,
            service: this.editedItem.service,
            resource: this.editedItem.resource ? this.editedItem.resource : null,
            event: this.editedItem.event ? this.editedItem.event : null,
            group: this.editedItem.group ? this.editedItem.group : null,
            tags: this.editedItem.tags,
            origin: this.editedItem.origin ? this.editedItem.origin : null,
            startTime: this.toISODate(
              this.editedItem.period.startDate,
              this.editedItem.period.startTime
            ),
            endTime: this.toISODate(
              this.editedItem.period.endDate,
              this.editedItem.period.endTime
            ),
            text: this.editedItem.text
          }
        ])
      } else {
        this.$store.dispatch(
          'blackouts/createBlackout',
          Object.assign(this.editedItem, {
            id: null,
            startTime: this.toISODate(
              this.editedItem.period.startDate,
              this.editedItem.period.startTime
            ),
            endTime: this.toISODate(
              this.editedItem.period.endDate,
              this.editedItem.period.endTime
            )
          })
        )
      }
      this.close()
    }
  }
}
</script>

<style>
/* the narrow time fields need all of their width to show "HH:mm" */
.blackout-time .v-field__input {
  padding-inline-end: 0;
}

.blackout-time .v-combobox__selection {
  max-width: 100%;
  margin-inline-end: 0;
}

/* Vuetify 1.5 icons without a colour were rgba(0, 0, 0, 0.54) */
.blackout-list .status-icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

/* the 1.5 search field started from the input's intrinsic width before growing */
.blackout-list .v-card-title > .v-text-field {
  flex-basis: 194px;
}

/* Vuetify 1.5 button toggle: 36px high, 40px buttons, faded when off */
.blackout-list .status-toggle .v-btn {
  min-width: 0;
  padding: 0 8px;
  opacity: 0.4;
}

.blackout-list .status-toggle .v-btn.v-btn--active {
  opacity: 1;
}

.blackout-list .status-toggle .v-btn:not(:last-child) {
  border-inline-end: 1px solid transparent;
}

.blackout-list .status-toggle .v-btn.v-btn--active:not(:last-child) {
  border-inline-end-color: rgba(0, 0, 0, 0.26);
}
</style>
