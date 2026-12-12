<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="metrics"
      :items-per-page="-1"
      class="px-2"
      hide-default-footer
      hover
    >
      <template #item="{ item }">
        <tr>
          <td>{{ item.title }}</td>
          <td>{{ $filters.capitalize(item.type) }}</td>
          <td>{{ item.group }}.{{ item.name }}</td>
          <td>{{ item.value || item.count }}</td>
          <td>{{ avgTime(item) }}</td>
        </tr>
      </template>
    </v-data-table>

    <v-data-table
      :headers="uptimeHeaders"
      :items="uptime"
      :items-per-page="-1"
      class="px-2"
      hide-default-footer
      hover
    >
      <template #item="{ item }">
        <tr>
          <td>{{ $t('LastUpdate') }}</td>
          <td>
            <date-time
              v-if="item.lastTime"
              :value="item.lastTime"
              format="longDate"
            />
          </td>
          <td>{{ $t('Uptime') }}</td>
          <td>{{ $filters.days(item.uptime / 1000) }}</td>
        </tr>
      </template>
    </v-data-table>
  </div>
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
    headers: [
      {title: i18n.t('Metric'), key: 'title', sortable: false},
      {title: i18n.t('Type'), key: 'type', sortable: false},
      {title: i18n.t('Name'), key: 'name', sortable: false},
      {title: i18n.t('Value'), key: 'value', sortable: false},
      {title: i18n.t('AvgTime'), key: 'time', sortable: false},
    ],
    // the uptime table has an empty header row, like it did with Vuetify 1.5
    uptimeHeaders: [
      {title: '', key: 'lastUpdate', sortable: false},
      {title: '', key: 'lastTime', sortable: false},
      {title: '', key: 'uptimeLabel', sortable: false},
      {title: '', key: 'uptime', sortable: false}
    ]
  }),
  computed: {
    metrics() {
      return this.$store.state.management.metrics
    },
    uptime() {
      return [{
        lastTime: moment(this.$store.state.management.time).utc().toISOString(),
        uptime: this.$store.state.management.uptime
      }]
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    refresh(val) {
      val || this.getStatus()
    }
  },
  created() {
    this.getStatus()
  },
  methods: {
    getStatus() {
      return this.$store.dispatch('management/getStatus')
    },
    avgTime(item) {
      if (item.type == 'timer') {
        return (item.totalTime / item.count).toFixed(2) + ' ms'
      } else {
        return 'n/a'
      }
    }
  }
}
</script>

<style></style>
