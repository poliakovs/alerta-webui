<template>
  <div>
    <v-data-table-server
      v-model="selected"
      v-model:page="page"
      v-model:items-per-page="itemsPerPage"
      v-model:sort-by="sortBy"
      :headers="customHeaders"
      :items="alerts"
      :items-length="totalItems"
      :items-per-page-options="rowsPerPageItems"
      item-value="id"
      return-object
      show-select
      :loading="isSearching"
      class="alert-table"
      :class="[ displayDensity ]"
      :style="columnWidths"
    >
      <template #[`header.data-table-select`]="{ allSelected, someSelected, selectAll }">
        <v-checkbox-btn
          :model-value="allSelected"
          :indeterminate="someSelected && !allSelected"
          density="compact"
          class="select-box"
          :aria-label="$t('SelectAll')"
          @update:model-value="selectAll"
        />
      </template>
      <template #item="{ item, internalItem, isSelected, toggleSelect }">
        <tr
          :style="{ 'background-color': severityColor(item.severity) }"
          class="hover-lighten"
          tabindex="0"
          @click="selectItem(item)"
          @keydown.enter="selectItem(item)"
          @keydown.space.prevent="selectItem(item)"
        >
          <td
            class="text-no-wrap"
            :style="fontStyle"
          >
            <v-checkbox-btn
              v-if="selectableRows"
              :model-value="isSelected(internalItem)"
              color="gray"
              density="compact"
              class="select-box"
              :ripple="false"
              @update:model-value="toggleSelect(internalItem)"
              @click.stop
            />
            <v-icon
              v-else-if="item.trendIndication == 'moreSevere'"
              :class="['trend-arrow', textColor(item.severity)]"
              :size="fontSize"
              @click.stop="toggleSelect(internalItem)"
            >
              arrow_upward
            </v-icon>
            <v-icon
              v-else-if="item.trendIndication == 'lessSevere'"
              :class="['trend-arrow', textColor(item.severity)]"
              :size="fontSize"
              @click.stop="toggleSelect(internalItem)"
            >
              arrow_downward
            </v-icon>
            <v-icon
              v-else
              :class="['trend-arrow', textColor(item.severity)]"
              :size="fontSize"
              @click.stop="toggleSelect(internalItem)"
            >
              remove
            </v-icon>
          </td>
          <td
            v-for="col in $config.columns"
            :key="col"
            :class="['text-no-wrap', textColor(item.severity)]"
            :style="fontStyle"
          >
            <span
              v-if="col == 'id'"
            >
              {{ $filters.shortId(item.id) }}
            </span>
            <span
              v-if="col == 'resource'"
            >
              {{ item.resource }}
            </span>
            <span
              v-if="col == 'event'"
            >
              {{ item.event }}
            </span>
            <span
              v-if="col == 'environment'"
            >
              {{ item.environment }}
            </span>
            <span
              v-if="col == 'severity'"
            >
              <span
                :class="['label', 'label-' + item.severity.toLowerCase()]"
                :style="fontStyle"
              >
                {{ $filters.capitalize(item.severity) }}
              </span>
            </span>
            <span
              v-if="col == 'correlate'"
            >
              {{ item.correlate.join(', ') }}
            </span>
            <span
              v-if="col == 'status'"
            >
              <span
                class="label"
                :style="fontStyle"
              >
                {{ $filters.capitalize(item.status) }}

              </span>
              <span
                v-if="showNotesIcon"
              >
                <span
                  v-if="lastNote(item)"
                  class="pl-2"
                >
                  <v-tooltip location="bottom">
                    <template #activator="{ props: tooltipProps }">
                      <v-icon
                        v-bind="tooltipProps"
                        size="small"
                      >text_snippet</v-icon>
                    </template>
                    <span>{{ lastNote(item) }}</span>
                  </v-tooltip>
                </span>
              </span>
            </span>
            <span
              v-if="col == 'service'"
            >
              {{ item.service.join(', ') }}
            </span>
            <span
              v-if="col == 'group'"
            >
              {{ item.group }}
            </span>
            <span
              v-if="col == 'value'"
            >
              <div class="fixed-table">
                <div class="text-truncate">
                  <span v-html="item.value" />
                </div>
              </div>
            </span>
            <span
              v-if="col == 'text'"
            >
              <div class="fixed-table">
                <div class="text-truncate">
                  <span v-html="item.text" />
                </div>
              </div>
            </span>
            <span
              v-if="col == 'tags'"
            >
              <span
                v-for="tag in item.tags"
                :key="tag"
              ><span
                class="label"
                :style="fontStyle"
              >{{ tag }}</span>&nbsp;</span>
            </span>
            <span
              v-if="item.attributes.hasOwnProperty(col)"
            >
              <span v-html="item.attributes[col]" />
            </span>
            <span
              v-if="col == 'origin'"
            >
              {{ item.origin }}
            </span>
            <span
              v-if="col == 'type'"
            >
              <span
                class="label"
                :style="fontStyle"
              >
                {{ $filters.splitCaps(item.type) }}
              </span>
            </span>
            <span
              v-if="col == 'createTime'"
            >
              <date-time
                :value="item.createTime"
                format="mediumDate"
              />
            </span>
            <span
              v-if="col == 'timeout'"
            >
              {{ $filters.hhmmss(item.timeout) }}
            </span>
            <span
              v-if="col == 'timeoutLeft'"
              class="text-right"
            >
              {{ $filters.hhmmss(timeoutLeft(item)) }}
            </span>
            <!-- rawData not supported -->
            <span
              v-if="col == 'customer' && $config.customer_views"
            >
              {{ item.customer }}
            </span>
            <span
              v-if="col == 'duplicateCount'"
            >
              {{ item.duplicateCount }}
            </span>
            <span
              v-if="col == 'repeat'"
            >
              <span
                class="label"
                :style="fontStyle"
              >
                {{ $filters.capitalize(item.repeat) }}
              </span>
            </span>
            <span
              v-if="col == 'previousSeverity'"
            >
              <span
                :class="['label', 'label-' + item.previousSeverity.toLowerCase()]"
                :style="fontStyle"
              >
                {{ $filters.capitalize(item.previousSeverity) }}
              </span>
            </span>
            <!-- trendIndication not supported -->
            <span
              v-if="col == 'receiveTime'"
            >
              <date-time
                :value="item.receiveTime"
                format="mediumDate"
              />
            </span>
            <span
              v-if="col == 'duration'"
              class="text-right"
            >
              {{ $filters.hhmmss(duration(item)) }}
            </span>
            <span
              v-if="col == 'lastReceiveId'"
            >
              {{ $filters.shortId(item.lastReceiveId) }}
            </span>
            <span
              v-if="col == 'lastReceiveTime'"
            >
              <date-time
                :value="item.lastReceiveTime"
                format="mediumDate"
              />
            </span>
            <!-- only history supported is most recent note -->
            <span
              v-if="col == 'note'"
            >
              {{ lastNote(item) }}
            </span>
          </td>
          <td
            :class="['text-no-wrap', textColor(item.severity)]"
          >
            <div
              class="action-buttons"
              :style="{ 'background-color': severityColor(item.severity) }"
            >
              ...&nbsp;
              <v-btn
                v-if="isAcked(item.status) || isClosed(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Open')"
                @click.stop="takeAction(item.id, 'open')"
              >
                <v-icon
                  :size="fontSize"
                >
                  refresh
                </v-icon>
              </v-btn>

              <v-btn
                v-if="!isWatched(item.tags)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Watch')"
                @click.stop="watchAlert(item.id)"
              >
                <v-icon
                  :size="fontSize"
                >
                  visibility
                </v-icon>
              </v-btn>
              <v-btn
                v-if="isWatched(item.tags)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Unwatch')"
                @click.stop="unwatchAlert(item.id)"
              >
                <v-icon
                  :size="fontSize"
                >
                  visibility_off
                </v-icon>
              </v-btn>

              <v-btn
                v-if="isOpen(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Ack')"
                @click.stop="ackAlert(item.id)"
              >
                <v-icon
                  :size="fontSize"
                >
                  check
                </v-icon>
              </v-btn>
              <v-btn
                v-if="isAcked(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Unack')"
                @click.stop="takeAction(item.id, 'unack')"
              >
                <v-icon
                  :size="fontSize"
                >
                  undo
                </v-icon>
              </v-btn>

              <v-btn
                v-if="isOpen(item.status) || isAcked(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Shelve')"
                @click.stop="shelveAlert(item.id)"
              >
                <v-icon
                  :size="fontSize"
                >
                  schedule
                </v-icon>
              </v-btn>
              <v-btn
                v-if="isShelved(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Unshelve')"
                @click.stop="takeAction(item.id, 'unshelve')"
              >
                <v-icon
                  :size="fontSize"
                >
                  restore
                </v-icon>
              </v-btn>

              <v-btn
                v-if="!isClosed(item.status)"
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Close')"
                @click.stop="takeAction(item.id, 'close')"
              >
                <v-icon
                  :size="fontSize"
                >
                  highlight_off
                </v-icon>
              </v-btn>
              <v-btn
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                :aria-label="$t('Delete')"
                @click.stop="deleteAlert(item.id)"
              >
                <v-icon
                  :size="fontSize"
                >
                  delete
                </v-icon>
              </v-btn>
              <!-- <v-btn
                icon
                variant="text"
                size="small"
                class="btn--plain pa-0 ma-0"
                @click.stop="clipboardCopy(JSON.stringify(item, null, 4))"
              >
                <v-icon
                  :size="fontSize"
                >
                  content_copy
                </v-icon>
              </v-btn> -->

              <v-menu location="bottom end">
                <template #activator="{ props: menuProps }">
                  <v-btn
                    v-bind="menuProps"
                    icon
                    variant="text"
                    size="small"
                    class="btn--plain pa-0 ma-0"
                    :aria-label="$t('More')"
                    @click.stop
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
                    @click.stop="takeAction(item.id, action)"
                  >
                    {{ $filters.splitCaps(action) }}
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>
          </td>
        </tr>
      </template>
      <template #no-data>
        <div class="text-center">
          <span v-if="isLoading">{{ $t('Loading') }}...</span>
          <span v-if="!isLoading">{{ $t('NoDataAvailable') }}</span>
        </div>
      </template>
    </v-data-table-server>
  </div>
</template>

<script>
import debounce from 'lodash/debounce'
import DateTime from './lib/DateTime.vue'
import moment from 'moment'
import i18n from '@/plugins/i18n'
import filters from '@/filters'

export default {
  components: {
    DateTime
  },
  props: {
    alerts: {
      type: Array,
      default: () => []
    }
  },
  emits: ['set-alert'],
  data: () => ({
    search: '',
    headersMap: {
      id: { title: i18n.t('AlertId'), key: 'id' },
      resource: { title: i18n.t('Resource'), key: 'resource' },
      event: { title: i18n.t('Event'), key: 'event' },
      environment: { title: i18n.t('Environment'), key: 'environment' },
      severity: { title: i18n.t('Severity'), key: 'severity' },
      correlate: { title: i18n.t('Correlate'), key: 'correlate' },
      status: { title: i18n.t('Status'), key: 'status' },
      service: { title: i18n.t('Service'), key: 'service' },
      group: { title: i18n.t('Group'), key: 'group' },
      value: { title: i18n.t('Value'), key: 'value', headerProps: { class: 'value-header' } },
      text: { title: i18n.t('Description'), key: 'text', headerProps: { class: 'text-header' } },
      tags: { title: i18n.t('Tags'), key: 'tags' },
      attributes: { title: i18n.t('Attribute'), key: 'attributes' },
      origin: { title: i18n.t('Origin'), key: 'origin' },
      type: { title: i18n.t('Type'), key: 'type' },
      createTime: { title: i18n.t('CreateTime'), key: 'createTime' },
      timeout: { title: i18n.t('Timeout'), key: 'timeout' },
      timeoutLeft: { title: i18n.t('TimeoutLeft'), key: 'timeoutLeft' },
      customer: { title: i18n.t('Customer'), key: 'customer' },
      duplicateCount: { title: i18n.t('Dupl'), key: 'duplicateCount' },
      repeat: { title: i18n.t('Repeat'), key: 'repeat' },
      previousSeverity: { title: i18n.t('PrevSeverity'), key: 'previousSeverity' },
      trendIndication: { title: i18n.t('TrendIndication'), key: 'trendIndication' },
      receiveTime: { title: i18n.t('ReceiveTime'), key: 'receiveTime' },
      duration: { title: i18n.t('Duration'), key: 'duration' },
      lastReceiveId: { title: i18n.t('LastReceiveId'), key: 'lastReceiveId' },
      lastReceiveTime: { title: i18n.t('LastReceiveTime'), key: 'lastReceiveTime' },
      note: { title: i18n.t('LastNote'), key: 'note', sortable: false }
    },
    details: false,
    selectedId: null,
    // "All" rows per page is sent to the server as the total count, so
    // remember that "All" was chosen to keep showing it in the footer
    allRowsPerPage: false,
    timer: null
  }),
  computed: {
    displayDensity() {
      return (
        this.$store.getters.getPreference('displayDensity') ||
        this.$store.state.alerts.displayDensity
      )
    },
    fontStyle() {
      const font = this.$store.getters.getPreference('font')
      return {
        'font-family': font['font-family'],
        'font-size': font['font-size'],
        'font-weight': font['font-weight']
      }
    },
    fontSize() {
      return this.$store.getters.getPreference('font')['font-size']
    },
    columnWidths() {
      return {
        '--value-width': this.valueWidth() + 'px',
        '--text-width': this.textWidth() + 'px'
      }
    },
    isLoading() {
      return this.$store.state.alerts.isLoading
    },
    isSearching() {
      return this.$store.state.alerts.isSearching ? 'primary' : false
    },
    showNotesIcon() {
      return this.$store.getters.getPreference('showNotesIcon')
    },
    rowsPerPage() {
      return this.$store.getters.getPreference('rowsPerPage')
    },
    pagination: {
      get() {
        return this.$store.state.alerts.pagination
      },
      set(value) {
        this.$store.dispatch('alerts/setPagination', value)
      }
    },
    totalItems() {
      return this.pagination.totalItems || 0
    },
    rowsPerPageItems() {
      const items = [...(this.pagination.rowsPerPageItems || [])]
      if (!items.includes(100)) {
        items.push(100)
      }
      return [...items, { value: -1, title: 'All' }]
    },
    page: {
      get() {
        return this.pagination.page
      },
      set(value) {
        this.pagination = { page: value }
      }
    },
    itemsPerPage: {
      get() {
        const rowsPerPage = this.pagination.rowsPerPage
        return this.allRowsPerPage || !this.rowsPerPageItems.includes(rowsPerPage) ? -1 : rowsPerPage
      },
      set(value) {
        this.allRowsPerPage = value === -1
        this.pagination = {
          page: 1,
          rowsPerPage: value === -1 ? Math.max(this.totalItems, 1) : value
        }
      }
    },
    sortBy: {
      get() {
        const { sortBy, descending } = this.pagination
        return typeof sortBy === 'string' && sortBy !== 'default'
          ? [{ key: sortBy, order: descending ? 'desc' : 'asc' }]
          : []
      },
      set(value) {
        const sort = value && value[0]
        this.pagination = {
          sortBy: sort ? sort.key : null,
          descending: sort ? sort.order === 'desc' : false
        }
      }
    },
    actions() {
      return this.$config.actions
    },
    customHeaders() {
      return this.$config.columns.map(c =>
        this.headersMap[c] || { title: filters.capitalize(c), key: 'attributes.' + c }
      )
    },
    selectedItem() {
      return this.alerts.filter(a => a.id == this.selectedId)[0]
    },
    selectableRows() {
      return this.selected.length > 0
    },
    selected: {
      get() {
        return this.$store.state.alerts.selected
      },
      set(value) {
        this.$store.dispatch('alerts/updateSelected', value)
      }
    },
    ackTimeout() {
      return this.$store.getters.getPreference('ackTimeout')
    },
    shelveTimeout() {
      return this.$store.getters.getPreference('shelveTimeout')
    },
    username() {
      return this.$store.getters['auth/getUsername']
    }
  },
  watch: {
    rowsPerPage(val) {
      this.allRowsPerPage = false
      this.pagination = Object.assign({}, this.pagination, {rowsPerPage: val})
    },
    totalItems(val) {
      // keep "All" showing every alert when more arrive
      if (this.allRowsPerPage && val > this.pagination.rowsPerPage) {
        this.pagination = { rowsPerPage: val }
      }
    }
  },
  methods: {
    duration(item) {
      return moment.duration(moment().diff(moment(item.receiveTime)))
    },
    timeoutLeft(item) {
      let ackedOrShelved = this.isShelved(item.status) || this.isAcked(item.status)
      let lastModified = ackedOrShelved && item.updateTime ? item.updateTime : item.lastReceiveTime
      let expireTime = moment(lastModified).add(item.timeout, 'seconds')
      return expireTime.isAfter() ? expireTime.diff(moment(), 'seconds') : moment.duration()
    },
    lastNote(item) {
      const note = item.history.filter(h => h.type == 'note' || h.type == 'dismiss').pop()
      return note && note.type == 'note' ? note.text : ''
    },
    valueWidth() {
      return this.$store.getters.getPreference('valueWidth')
    },
    textWidth() {
      return this.$store.getters.getPreference('textWidth')
    },
    textColor(severity) {
      if (this.severityColor(severity) === 'black' || this.severityColor(severity) === '#000000') {
        return 'text-white'
      }
      return this.$store.getters.getConfig('colors').text
        ? `text-${this.$store.getters.getConfig('colors').text}`
        : ''
    },
    severityColor(severity) {
      return this.$store.getters.getConfig('colors').severity[severity] || 'white'
    },
    selectItem(item) {
      if (!this.selected.length) {
        this.$emit('set-alert', item)
      }
    },
    isOpen(status) {
      return status == 'open' || status == 'NORM' || status == 'UNACK' || status == 'RTNUN'
    },
    isWatched(tags) {
      return tags ? tags.indexOf(`watch:${this.username}`) > -1 : false
    },
    isAcked(status) {
      return status == 'ack' || status == 'ACKED'
    },
    isShelved(status) {
      return status == 'shelved' || status == 'SHLVD'
    },
    isClosed(status) {
      return status == 'closed'
    },
    takeAction: debounce(function(id, action) {
      this.$store
        .dispatch('alerts/takeAction', [id, action, ''])
        .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    ackAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/takeAction', [id, 'ack', '', this.ackTimeout])
        .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    shelveAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/takeAction', [id, 'shelve', '', this.shelveTimeout])
        .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    watchAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/watchAlert', id)
        .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    unwatchAlert: debounce(function(id) {
      this.$store
        .dispatch('alerts/unwatchAlert', id)
        .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    deleteAlert: debounce(function(id) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('alerts/deleteAlert', id)
          .then(() => this.$store.dispatch('alerts/getAlerts'))
    }, 200, {leading: true, trailing: false}),
    clipboardCopy(text) {
      let textarea = document.createElement('textarea')
      textarea.textContent = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
  }
}
</script>

<style>
.alert-table > .v-table__wrapper > table > thead > tr > th,
.alert-table > .v-table__wrapper > table > tbody > tr > td {
  padding: 0px 5px !important;
}

.alert-table .value-header {
  width: var(--value-width);
  min-width: var(--value-width);
}

.alert-table .text-header {
  width: var(--text-width);
  min-width: var(--text-width);
}

.alert-table.comfortable > .v-table__wrapper > table > tbody > tr > td {
  height: 42px !important;
}

.alert-table.compact > .v-table__wrapper > table > tbody > tr > td {
  height: 34px !important;
}

.alert-table > .v-table__wrapper > table > tbody > tr > td {
  border-top: 1px solid rgb(221, 221, 221);
}

/* containing block for the action buttons shown on hover/focus */
.alert-table > .v-table__wrapper > table > tbody > tr {
  position: relative;
}

.fixed-table {
  display: table;
  table-layout: fixed;
  width: 100%;
}

.alert-table i.trend-arrow {
  width: 24px !important;
}

.alert-table .select-box {
  flex: none;
}

.alert-table .label {
  font-weight: bold;
  line-height: 14px;
  color: #ffffff;
  text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  vertical-align: baseline;
  background-color: #999999;
}

.alert-table .label {
  padding: 1px 4px 2px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
  border-radius: 3px;
}

.alert-table .label-critical {
  background-color: #b94a48;
}

.alert-table .label-major {
  background-color: #f89406;
}

.alert-table .label-minor {
  background-color: #ffd700;
}

.alert-table .label-warning {
  background-color: #3a87ad;
}

.alert-table .label-normal,
.alert-table .label-cleared,
.alert-table .label-ok,
.alert-table .label-informational {
  background-color: #468847;
}

.alert-table .label-inverse {
  background-color: #333333;
}

.hover-lighten:hover {
  filter: brightness(0.87);
}

div.action-buttons {
  position: absolute;
  opacity: 0;
  right: 0;
  top: 0.5em;
  height: 2em;
}

tr:hover div.action-buttons {
  opacity: 1;
}

tr:focus-within div.action-buttons {
  opacity: 1;
}

.alert-table tr:focus {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

@media (hover: none) {
  div.action-buttons {
    opacity: 1;
  }
}
</style>
