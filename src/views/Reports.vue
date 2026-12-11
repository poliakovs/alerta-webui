<template>
  <div class="reports">
    <v-card>
      <v-card-title class="title">
        {{ $t('Reports') }}
        <v-spacer />
        <div class="report-page-size">
          <v-select
            :model-value="rowsPerPage"
            :items="rowsPerPageItems"
            :label="$t('Top')"
            density="compact"
            hide-details
            type="number"
            @update:model-value="rowsPerPage = Number($event)"
          />
        </div>

        <v-btn
          flat
          icon
          :class="{ 'filter-active': isActive }"
          @click="sidesheet = !sidesheet"
        >
          <v-icon>filter_list</v-icon>
        </v-btn>
      </v-card-title>

      <top-offenders />
      <top-flapping />
      <top-standing />
    </v-card>

    <report-filter
      :model-value="sidesheet"
      @update:model-value="sidesheet = $event"
    />
  </div>
</template>

<script>
import TopOffenders from '@/components/reports/TopOffenders.vue'
import TopFlapping from '@/components/reports/TopFlapping.vue'
import TopStanding from '@/components/reports/TopStanding.vue'
import ReportFilter from '@/components/reports/ReportFilter.vue'

import i18n from '@/plugins/i18n'

export default {
  components: {
    TopOffenders,
    TopFlapping,
    TopStanding,
    ReportFilter
  },
  data: () => ({
    sidesheet: false,
    rowsPerPageItems: [10, 20, 50, 100, 200]
  }),
  computed: {
    filter() {
      return this.$store.state.reports.filter
    },
    isActive() {
      return this.filter.text || this.filter.environment || this.filter.severity
        || this.filter.status || this.filter.customer || this.filter.service
        || this.filter.group || this.filter.dateRange[0] || this.filter.dateRange[1]
    },
    rowsPerPage: {
      get() {
        return this.$store.state.reports.pagination.rowsPerPage
      },
      set(value) {
        this.$store.dispatch('reports/setPageSize', value)
      }
    },
  }
}
</script>

<style scoped>
.report-page-size {
  width: 120px;
  margin-right: 8px;
}
</style>
