<template>
  <v-card class="heartbeat-list">
    <v-card-title class="text-h6">
      {{ $t('Heartbeats') }}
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
              value="ok"
            >
              <v-icon>check_circle</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('OK') }} ({{ statusCounts.ok }})</span>
        </v-tooltip>
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              value="slow"
            >
              <v-icon>access_time</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Slow') }} ({{ statusCounts.slow }})</span>
        </v-tooltip>
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              value="expired"
            >
              <v-icon>timer_off</v-icon>
            </v-btn>
          </template>
          <span>{{ $t('Expired') }} ({{ statusCounts.expired }})</span>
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
      :items="heartbeats"
      :items-per-page-options="rowsPerPageItems"
      class="px-2"
      :search="search"
      :loading="isLoading"
      must-sort
    >
      <template #item="{ item }">
        <tr>
          <td>{{ item.origin }}</td>
          <td
            v-if="$config.customer_views"
          >
            {{ item.customer }}
          </td>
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
          <td>
            {{ item.attributes }}
          </td>
          <td>
            <date-time
              :value="item.createTime"
              format="mediumDate"
            />
          </td>
          <td>
            <date-time
              :value="item.receiveTime"
              format="mediumDate"
            />
          </td>
          <td>
            {{ diffTime(item.createTime, item.receiveTime) }} ms
          </td>
          <td
            class="text-center text-no-wrap"
          >
            {{ $filters.hhmmss(timeoutLeft(item)) }}
          </td>
          <td>
            {{ $filters.timeago(item.receiveTime) }}
          </td>
          <td>
            <span :class="['label', 'label-' + item.status.toLowerCase()]">
              {{ $filters.capitalize(item.status) }}
            </span>
          </td>
          <td class="text-no-wrap">
            <v-btn
              v-has-perms.disable="'write:heartbeats'"
              icon
              variant="text"
              class="btn--plain mr-0"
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
</template>

<script>
import DateTime from './lib/DateTime.vue'
import moment from 'moment'
import i18n from '@/plugins/i18n'

export default {
  components: {
    DateTime
  },
  data: () => ({
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'receiveTime', order: 'desc' }],
    rowsPerPageItems: [10, 20, 30, 40, 50, 100, { value: -1, title: 'All' }],
    status: ['ok', 'slow', 'expired'],
    search: '',
    headers: [
      { title: i18n.t('Origin'), key: 'origin' },
      { title: i18n.t('Customer'), key: 'customer' },
      { title: i18n.t('Tags'), key: 'tags' },
      { title: i18n.t('Attributes'), key: 'attributes' },
      { title: i18n.t('CreateTime'), key: 'createTime' },
      { title: i18n.t('ReceiveTime'), key: 'receiveTime' },
      { title: i18n.t('Latency'), key: 'latency' },
      { title: i18n.t('Timeout'), key: 'timeout' },
      { title: i18n.t('Since'), key: 'since' },
      { title: i18n.t('Status'), key: 'status' },
      { title: i18n.t('Actions'), key: 'actions', sortable: false }
    ]
  }),
  computed: {
    heartbeats() {
      return this.$store.state.heartbeats.heartbeats.filter(hb => !this.status || this.status.includes(hb.status))
    },
    // shown in the status toggle tooltips, so an empty status explains an unchanged list
    statusCounts() {
      const counts = {ok: 0, slow: 0, expired: 0}
      this.$store.state.heartbeats.heartbeats.forEach(hb => {
        if (hb.status in counts) counts[hb.status]++
      })
      return counts
    },
    computedHeaders() {
      return this.headers.filter(h => !this.$config.customer_views ? h.key != 'customer' : true)
    },
    isLoading() {
      return this.$store.state.heartbeats.isLoading
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    refresh(val) {
      val || this.getHeartbeats()
    }
  },
  created() {
    this.getHeartbeats()
  },
  methods: {
    timeoutLeft(item) {
      let expireTime = moment(item.createTime).add(item.timeout, 'seconds')
      return expireTime.isAfter() ? expireTime.diff(moment(), 'seconds') : moment.duration()
    },
    getHeartbeats() {
      this.$store.dispatch('heartbeats/getHeartbeats')
    },
    deleteItem(item) {
      confirm(i18n.t('ConfirmDelete')) &&
        this.$store.dispatch('heartbeats/deleteHeartbeat', item.id)
    },
    diffTime(a, b) {
      return new Date(b).getTime() - new Date(a).getTime()
    }
  }
}
</script>

<style>
/* the 1.5 search field started from the input's intrinsic width before growing */
.heartbeat-list .v-card-title > .v-text-field {
  flex-basis: 194px;
}

/* Vuetify 1.5 button toggle: 36px high, 40px buttons, faded when off */
.heartbeat-list .status-toggle .v-btn {
  min-width: 0;
  padding: 0 8px;
  opacity: 0.4;
}

.heartbeat-list .status-toggle .v-btn.v-btn--active {
  opacity: 1;
}

.heartbeat-list .status-toggle .v-btn:not(:last-child) {
  border-inline-end: 1px solid transparent;
}

.heartbeat-list .status-toggle .v-btn.v-btn--active:not(:last-child) {
  border-inline-end-color: rgba(0, 0, 0, 0.26);
}

.heartbeat-list .label {
  font-size: 13px;
  font-weight: bold;
  line-height: 14px;
  color: #ffffff;
  text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  vertical-align: baseline;
  background-color: #999999;
}

.heartbeat-list .label {
  padding: 1px 4px 2px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
  border-radius: 3px;
}

.heartbeat-list .label-expired {
  background-color: #b94a48;
}

.heartbeat-list .label-slow {
  background-color: #3a87ad;
}

.heartbeat-list .label-ok {
  background-color: #468847;
}
</style>
