<template>
  <div class="reports">
    <v-card>
      <v-card-title class="text-h6">
        {{ $t('Reports') }}
        <v-spacer />
        <div class="report-page-size">
          <v-select
            v-model="rowsPerPage"
            :items="rowsPerPageItems"
            :prefix="$t('Top')"
          />
        </div>

        <v-btn
          icon
          variant="text"
          class="mx-2"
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

    <report-filter v-model="sidesheet" />
  </div>
</template>

<script>
import TopOffenders from '@/components/reports/TopOffenders.vue'
import TopFlapping from '@/components/reports/TopFlapping.vue'
import TopStanding from '@/components/reports/TopStanding.vue'
import ReportFilter from '@/components/reports/ReportFilter.vue'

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
/* the filter drawer is absolutely positioned over the report cards */
.reports {
  position: relative;
}

/* same width as the xs1 flex column used with Vuetify 1.5 */
.report-page-size {
  flex: 0 0 8.333333%;
  max-width: 8.333333%;
}

/* red dot on the filter button; v-btn uses ::after for its focus ring, so reset that */
.filter-active::after {
  background-color: rgb(255, 82, 82);
  border: 0;
  border-radius: 50%;
  box-sizing: border-box;
  content: " ";
  height: 8px;
  left: auto;
  opacity: 1;
  position: absolute;
  right: 7px;
  top: 9px;
  width: 8px;
}

/* 1.5 card titles used the body line height (Vuetify 3 sets 1.6 inside cards) */
.reports :deep(.v-card .v-card-title) {
  line-height: 1.5;
}

/* Vuetify 1.5 coloured links with the primary theme colour */
.reports :deep(a) {
  color: rgb(var(--v-theme-primary));
}
</style>
