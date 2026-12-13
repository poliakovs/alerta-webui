<template>
  <v-navigation-drawer
    :model-value="modelValue"
    absolute
    temporary
    :scrim="false"
    elevation="0"
    disable-resize-watcher
    :width="$vuetify.display.xs ? $vuetify.display.width : 360"
    location="right"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="0">
      <v-toolbar
        :color="isDark ? '#616161' : '#eeeeee'"
        flat
        density="compact"
      >
        <v-toolbar-title>
          {{ $t('Filters') }}
        </v-toolbar-title>
        <v-spacer />
        <v-btn
          icon
          :aria-label="$t('Close')"
          @click="close"
        >
          <v-icon>close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-container
        fluid
        class="pa-6"
      >
        <v-row align="center">
          <v-col
            cols="12"
            class="pb-0"
          >
            <v-text-field
              v-model="filterText"
              :label="$t('Search')"
              prepend-inner-icon="search"
              variant="outlined"
              clearable
              :hint="$t('FilterDescription')"
              persistent-hint
            />
          </v-col>

          <v-col
            cols="12"
            class="pb-0"
          >
            <v-select
              v-model="filterStatus"
              :items="statusList"
              chips
              :placeholder="$t('AllStatuses')"
              persistent-placeholder
              :label="$t('Status')"
              multiple
              variant="outlined"
              :hint="$t('StatusDescription')"
              persistent-hint
            />
          </v-col>

          <v-col
            v-if="$config.customer_views"
            cols="12"
            class="pb-0"
          >
            <v-select
              v-model="filterCustomer"
              :items="currentCustomers"
              :menu-props="{ maxHeight: 400 }"
              :placeholder="$t('AllCustomers')"
              persistent-placeholder
              :label="$t('Customer')"
              multiple
              variant="outlined"
              :hint="$t('CustomerDescription')"
              persistent-hint
            />
          </v-col>

          <v-col
            cols="12"
            class="pb-0"
          >
            <v-autocomplete
              v-model="filterService"
              :items="currentServices"
              :menu-props="{ maxHeight: 400 }"
              :placeholder="$t('AllServices')"
              persistent-placeholder
              :label="$t('Service')"
              multiple
              variant="outlined"
              :hint="$t('ServiceDescription')"
              persistent-hint
            />
          </v-col>

          <v-col
            cols="12"
            class="pb-0"
          >
            <v-select
              v-model="filterGroup"
              :items="currentGroups"
              :menu-props="{ maxHeight: 400 }"
              :placeholder="$t('AllGroups')"
              persistent-placeholder
              :label="$t('Group')"
              multiple
              variant="outlined"
              :hint="$t('GroupDescription')"
              persistent-hint
            />
          </v-col>

          <v-col
            cols="12"
            class="pb-0"
          >
            <span class="text-body-2 font-weight-medium">{{ $t('DateTime') }}</span>
            <v-select
              v-model="filterDateRangeItem"
              :items="dateRanges"
              name="dateRange"
              :label="$t('DateTime')"
              variant="solo"
              flat
              prepend-inner-icon="schedule"
              item-title="text"
              return-object
              hide-details
            />
          </v-col>

          <v-col
            v-show="showDateRange"
            cols="8"
            class="pb-0 pr-0"
          >
            <v-text-field
              v-model="period.startDate"
              :label="$t('StartDate')"
              prepend-inner-icon="event"
              variant="outlined"
              hide-details
              @click:prepend-inner="menu1 = !menu1"
            />
          </v-col>

          <v-col
            v-show="showDateRange"
            cols="4"
            class="pb-0 pl-1"
          >
            <v-text-field
              v-model="period.startTime"
              :label="$t('Time')"
              variant="outlined"
              hide-details
            />
          </v-col>

          <v-col
            class="pa-0"
          >
            <v-menu
              v-model="menu1"
              activator="parent"
              :open-on-click="false"
              :close-on-content-click="false"
              location="bottom start"
              :offset="[0, 40]"
              transition="scale-transition"
              min-width="290px"
            >
              <v-date-picker
                v-model="startDate"
                hide-header
                color="accent"
              />
            </v-menu>
          </v-col>
          <v-col
            v-show="showDateRange"
            cols="8"
            class="pb-0 pr-0"
          >
            <v-text-field
              v-model="period.endDate"
              :label="$t('EndDate')"
              prepend-inner-icon="event"
              variant="outlined"
              hide-details
              @click:prepend-inner="menu2 = !menu2"
            />
          </v-col>

          <v-col
            v-show="showDateRange"
            cols="4"
            class="pb-0 pl-1"
          >
            <v-text-field
              v-model="period.endTime"
              :label="$t('Time')"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col
            class="pa-0"
          >
            <v-menu
              v-model="menu2"
              activator="parent"
              :open-on-click="false"
              :close-on-content-click="false"
              location="bottom start"
              :offset="[0, 40]"
              transition="scale-transition"
              min-width="290px"
            >
              <v-date-picker
                v-model="endDate"
                hide-header
                color="accent"
              />
            </v-menu>
          </v-col>
        </v-row>
      </v-container>
    </v-card>
    <v-card flat>
      <v-card-actions>
        <v-btn
          v-show="showDateRange"
          color="primary"
          variant="elevated"
          @click="setDateRange"
        >
          {{ $t('Apply') }}
        </v-btn>
        <v-spacer />
        <v-btn
          color="blue-darken-1"
          variant="text"
          @click="reset"
        >
          {{ $t('Reset') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-navigation-drawer>
</template>

<script>
import moment from 'moment'
import i18n from '@/plugins/i18n'

export default {
  props: {
    modelValue: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue'],
  data: () => ({
    active: null,
    pagination: {
      rowsPerPage: 10,
      sortBy: 'updateTime'
    },
    showDateRange: false,
    menu1: false,
    menu2: false,
    period: {
      startDate: null,
      startTime: null,
      endDate: null,
      endTime: null
    },
  }),
  computed: {
    dateRanges() {
      return [
        { text: i18n.t('Latest'), range: [null, null] },
        { text: i18n.t('Hour'), range: [-3600, null] },
        { text: i18n.t('SixHours'), range: [-3600 * 6, null] },
        { text: i18n.t('TwelveHours'), range: [-3600 * 12, null] },
        { type: 'divider' },
        { text: i18n.t('SelectRange'), range: [0, 0] },
      ]
    },
    isDark() {
      return this.$store.getters.getPreference('isDark')
    },
    history() {
      return this.item.history.map((h, index) => ({ index: index, ...h }))
    },
    isWatched() {
      const tag = `watch:${this.username}`
      return this.item.tags.indexOf(tag) > -1
    },
    statusList() {
      // FIXME - remove defaultStatusMap from v7.0 onwards
      let defaultStatusMap = {
        'open': 'A',
        'assign': 'B',
        'ack': 'C',
        'shelved': 'D',
        'blackout': 'E',
        'closed': 'F',
        'expired': 'G',
        'unknown': 'H'
      }
      let statusMap = this.$config.alarm_model.status || defaultStatusMap
      return Object.keys(statusMap).sort((a, b) => {
        return statusMap[a].localeCompare(statusMap[b])
      })
    },
    currentCustomers() {
      return this.$store.getters['customers/customers']
    },
    currentServices() {
      return this.$store.getters['alerts/services']
    },
    currentGroups() {
      return this.$store.getters['alerts/groups']
    },
    filterText: {
      get() {
        return this.$store.state.alerts.filter.text
      },
      set(value) {
        this.$store.dispatch('alerts/setFilter', {
          text: value
        })
      }
    },
    filterStatus: {
      get() {
        return this.$store.state.alerts.filter.status
      },
      set(value) {
        this.$store.dispatch('alerts/setFilter', {
          status: value.length > 0 ? value : null
        })
      }
    },
    filterCustomer: {
      get() {
        return this.$store.state.alerts.filter.customer
      },
      set(value) {
        this.$store.dispatch('alerts/setFilter', {
          customer: value.length > 0 ? value : null
        })
      }
    },
    filterService: {
      get() {
        return this.$store.state.alerts.filter.service
      },
      set(value) {
        this.$store.dispatch('alerts/setFilter', {
          service: value.length > 0 ? value : null
        })
      }
    },
    filterGroup: {
      get() {
        return this.$store.state.alerts.filter.group
      },
      set(value) {
        this.$store.dispatch('alerts/setFilter', {
          group: value.length > 0 ? value : null
        })
      }
    },
    filterDateRange: {
      get() {
        // "Select Range" stays selected while the custom range is being edited
        return this.showDateRange || this.$store.state.alerts.filter.dateRange[0] > 0
          ? [0, 0]
          : this.$store.state.alerts.filter.dateRange
      },
      set(value) {
        if (value[0] === 0) {
          this.period = this.getDateRange(
            this.$store.state.alerts.filter.dateRange[0]
              ? this.$store.state.alerts.filter.dateRange[0]
              : moment().unix() - 7 * 24 * 3600,  // 7 days ago
            this.$store.state.alerts.filter.dateRange[1]
              ? this.$store.state.alerts.filter.dateRange[1]
              : moment().unix()
          )
          this.showDateRange = true
        } else {
          this.showDateRange = false
          this.$store.dispatch('alerts/setFilter', {
            dateRange: value
          })
        }
      }
    },
    // the ranges are arrays, which v-select would take as a list of values,
    // so select the whole item and map it to its range
    filterDateRangeItem: {
      get() {
        const range = JSON.stringify(this.filterDateRange)
        return this.dateRanges.find(r => r.range && JSON.stringify(r.range) === range) || null
      },
      set(item) {
        if (item) this.filterDateRange = item.range
      }
    },
    // v-date-picker works with Date objects, the period keeps 'YYYY-MM-DD' strings
    startDate: {
      get() {
        return this.toDate(this.period.startDate)
      },
      set(value) {
        this.period.startDate = this.fromDate(value)
        this.menu1 = false
      }
    },
    endDate: {
      get() {
        return this.toDate(this.period.endDate)
      },
      set(value) {
        this.period.endDate = this.fromDate(value)
        this.menu2 = false
      }
    },
    username() {
      return this.$store.getters['auth/getUsername']
    }
  },
  created() {
    if (this.$config.customer_views) {
      this.getCustomers()
    }
    this.getServices()
    this.getGroups()

    if (this.filterDateRange[0] === 0) {
      this.period = this.getDateRange(
        this.$store.state.alerts.filter.dateRange[0],
        this.$store.state.alerts.filter.dateRange[1]
      )
      this.showDateRange = true
    }
  },
  methods: {
    getCustomers() {
      this.$store.dispatch('customers/getCustomers')
    },
    getServices() {
      this.$store.dispatch('alerts/getServices')
    },
    getGroups() {
      this.$store.dispatch('alerts/getGroups')
    },
    getDateRange(from, to) {
      let t1 = moment.unix(from).utc()
      let t2 = moment.unix(to).utc()
      return {
        startDate: t1.format('YYYY-MM-DD'),
        startTime: t1.format('HH:mm'),
        endDate: t2.format('YYYY-MM-DD'),
        endTime: t2.format('HH:mm')
      }
    },
    toEpoch(date, time) {
      return new Date(date + ' ' + time).getTime() / 1000
    },
    toDate(date) {
      const m = moment(date, 'YYYY-MM-DD', true)
      return m.isValid() ? m.toDate() : null
    },
    fromDate(value) {
      return value ? moment(value).format('YYYY-MM-DD') : null
    },
    setDateRange() {
      this.$store.dispatch('alerts/setFilter', {
        dateRange: [
          this.toEpoch(
            this.period.startDate,
            this.period.startTime
          ),
          this.toEpoch(
            this.period.endDate,
            this.period.endTime
          )
        ]
      })
    },
    reset() {
      this.showDateRange = false
      this.$store.dispatch('alerts/resetFilter')
    },
    close() {
      this.$emit('update:modelValue', false)
    }
  }
}
</script>

<style></style>
