<template>
  <v-data-table
    :headers="headers"
    :items="manifest"
    :items-per-page="-1"
    class="px-2"
    hide-default-footer
    hover
  >
    <template #item="{ item }">
      <tr>
        <td class="text-center">
          {{ version }}
        </td>
        <td>
          <span class="hidden-sm-and-down">{{ $filters.capitalize(application) }} {{ $t('API') }}</span> {{ item.release }}
        </td>
        <td>{{ item.build }}</td>
        <td>
          <date-time
            v-if="item.date"
            :value="item.date"
            format="mediumDate"
          />
        </td>
        <td>
          <span class="hidden-sm-and-down">{{ item.revision }}</span>
          <span class="show-md-and-up">{{ item.revision.substring(0, 7) }}</span>
          <a
            :href="`https://github.com/alerta/alerta/commit/${item.revision}`"
            target="_blank"
          >
            <v-tooltip location="right">
              <template #activator="{ props }">
                <v-icon
                  v-bind="props"
                  size="small"
                >launch</v-icon>
              </template>
              {{ $t('OpenGitHub') }}
            </v-tooltip>
          </a>
        </td>
        <td>
          <a
            :href="$config.endpoint"
            target="_blank"
          >
            <span class="monospace">{{ $config.endpoint }}</span>
          </a>
          <v-tooltip
            :key="copyIconText"
            location="top"
          >
            <template #activator="{ props }">
              <v-icon
                v-bind="props"
                size="small"
                class="px-1"
                @click="clipboardCopy($config.endpoint)"
              >
                content_copy
              </v-icon>
            </template>
            <span>{{ copyIconText }}</span>
          </v-tooltip>
        </td>
      </tr>
    </template>
  </v-data-table>
</template>

<script>
import DateTime from './lib/DateTime.vue'
import i18n from '@/plugins/i18n'

export default {
  components: {
    DateTime
  },
  data: () => ({
    headers: [
      {title: i18n.t('WebUI'), key: 'version', sortable: false},
      {title: i18n.t('API'), key: 'release', sortable: false},
      {title: i18n.t('Build'), key: 'build', sortable: false},
      {title: i18n.t('Date'), key: 'date', sortable: false},
      {title: i18n.t('GitRevision'), key: 'revision', sortable: false},
      {title: i18n.t('APIEndpoint'), key: 'endpoint', sortable: false}
    ],
    manifest: [],
    copyIconText: i18n.t('Copy')
  }),
  computed: {
    application() {
      return this.$store.state.management.application
    },
    version() {
      return process.env.VUE_APP_VERSION || 'dev'
    },
    refresh() {
      return this.$store.state.refresh
    }
  },
  watch: {
    refresh(val) {
      val || this.getManifest()
    }
  },
  created() {
    this.getManifest()
      .then(() => this.manifest = Array.of(this.$store.state.management.manifest))
  },
  methods: {
    getManifest() {
      return this.$store.dispatch('management/getManifest')
    },
    clipboardCopy(text) {
      this.copyIconText = i18n.t('Copied')
      let textarea = document.createElement('textarea')
      textarea.textContent = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setTimeout(() => {
        this.copyIconText = i18n.t('Copy')
      }, 2000)
    }
  }
}
</script>

<style scoped>
/* Vuetify 1.5 coloured links with the primary theme colour and greyed out standalone icons */
a {
  color: rgb(var(--v-theme-primary));
}

.v-icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

.monospace {
  font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, Courier,
    monospace;
  font-size: 12px !important;
  font-weight: 600 !important;
}
</style>
