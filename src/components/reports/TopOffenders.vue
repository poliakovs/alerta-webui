<template>
  <div>
    <v-card>
      <v-card-title class="pt-6 font-weight-regular text-wrap">
        <div>
          <div class="text-h5">
            {{ $t('Top') }} {{ rowsPerPage }} {{ $t('Offenders') }}
          </div><br>
          <span class="text-grey">{{ $t('TopOffendersDescription') }}</span>
        </div>
        <v-spacer />
      </v-card-title>
      <v-data-table
        :headers="headers"
        :items="top10"
        :items-per-page="-1"
        class="px-2"
        hide-default-footer
        hover
      >
        <template #item="{ item }">
          <tr>
            <td>{{ item.event }}</td>
            <td class="text-center">
              {{ item.count }}
            </td>
            <td class="text-center">
              {{ item.duplicateCount }}
            </td>
            <td>{{ item.environments.join(', ') }}</td>
            <td>{{ item.services.join(', ') }}</td>
            <td>
              <span
                v-for="r in item.resources"
                :key="r.id"
              >
                <router-link :to="`/alert/${r.id}`">
                  {{ r.resource }}
                </router-link>
              </span>
            </td>
          </tr>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script>
import i18n from '@/plugins/i18n'

export default {
  data: () => ({
    headers: [
      {title: i18n.t('Event'), key: 'event', sortable: false},
      {title: i18n.t('Count'), key: 'count', sortable: false},
      {title: i18n.t('DuplCount'), key: 'duplicateCount', sortable: false},
      {title: i18n.t('Environment'), key: 'environment', sortable: false},
      {title: i18n.t('Services'), key: 'services', sortable: false},
      {title: i18n.t('Resources'), key: 'resources', sortable: false},
    ]
  }),
  computed: {
    top10() {
      if (this.filter) {
        return this.$store.state.reports.offenders
          .filter(alert =>
            this.filter.text
              ? Object.keys(alert).some(k => alert[k] && alert[k].toString().toLowerCase().includes(this.filter.text.toLowerCase()))
              : true
          )
      } else {
        return this.$store.state.reports.offenders
      }
    },
    filter() {
      return this.$store.state.reports.filter
    },
    rowsPerPage() {
      return this.$store.state.reports.pagination.rowsPerPage
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    filter: {
      handler(val) {
        this.getTopOffenders()
      },
      deep: true
    },
    rowsPerPage(val) {
      this.getTopOffenders()
    },
    refresh(val) {
      val || this.getTopOffenders()
    }
  },
  created() {
    this.getTopOffenders()
  },
  methods: {
    getTopOffenders() {
      return this.$store.dispatch('reports/getTopOffenders')
    }
  }
}
</script>

<style></style>
