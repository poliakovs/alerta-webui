<template>
  <v-form
    ref="form"
    class="preferences"
  >
    <v-card
      flat
      class="pl-4"
    >
      <v-card-title
        class="pb-0"
      >
        <div>
          <div class="text-h5">
            {{ $t('ApplicationSettings') }}
          </div>
        </div>
      </v-card-title>
      <v-card-actions class="pt-2">
        <div class="preferences__checkboxes pb-7">
          <v-checkbox
            v-model="isDark"
            :label="$t('DarkTheme')"
            hide-details
          />
          <v-checkbox
            v-model="isPlaySounds"
            :label="$t('PlaySounds')"
            hide-details
          />
        </div>
      </v-card-actions>
    </v-card>

    <v-card
      flat
      class="pl-4"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-card-title
            class="pb-0"
          >
            <div>
              <div class="text-h5">
                {{ $t('LanguageSettings') }}
              </div>
            </div>
          </v-card-title>
          <v-card-actions class="pt-2">
            <div class="preferences__fields">
              <v-select
                v-model="isLanguages"
                :items="languages"
                item-title="text"
                :label="$t('Languages')"
              />
            </div>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>

    <v-card
      flat
      class="pl-4"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-card-title
            class="pb-0"
          >
            <div>
              <div class="text-h5">
                {{ $t('DateTimeSettings') }}
              </div>
            </div>
          </v-card-title>
          <v-card-actions class="pt-2">
            <div class="preferences__fields">
              <v-select
                v-model="longDate"
                :items="computedDateFormats"
                item-title="text"
                :label="$t('LongDate')"
              />

              <v-select
                v-model="mediumDate"
                :items="computedDateFormats"
                item-title="text"
                :label="$t('MediumDate')"
              />

              <v-select
                v-model="shortTime"
                :items="computedTimeFormats"
                item-title="text"
                :label="$t('ShortTime')"
              />

              <v-select
                v-model="timezone"
                :items="timezoneOptions"
                item-title="text"
                :label="$t('DisplayMode')"
              />
            </div>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>

    <v-card
      flat
      class="pl-4"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-card-title
            class="pb-0"
          >
            <div>
              <div class="text-h5">
                {{ $t('AlertSettings') }}
              </div>
            </div>
          </v-card-title>
          <v-card-actions class="pt-2">
            <div class="preferences__checkboxes pb-7">
              <v-checkbox
                v-model="showAllowedEnvs"
                :label="$t('ShowAllowedEnvs')"
                hide-details
              />
              <v-checkbox
                v-model="showNotesIcon"
                :label="$t('ShowNotesIcon')"
                :hint="$t('ShowNotesHint')"
                persistent-hint
              />
            </div>
          </v-card-actions>
          <v-card-actions>
            <div class="preferences__fields">
              <v-select
                v-model="fontFamily"
                :items="computedFontFamilies"
                item-title="text"
                :label="$t('Font')"
              />
              <v-slider
                :model-value="Number(edited('fontSize'))"
                min="10"
                max="30"
                step="1"
                show-ticks="always"
                tick-size="2"
                :ticks="fontSizeTicks"
                thumb-label
                thumb-size="14"
                track-size="2"
                color="primary"
                track-color="grey-darken-2"
                class="mx-0 mt-4 mb-1"
                :label="$t('FontSize')"
                @update:model-value="slide('fontSize', $event)"
              />

              <v-slider
                :model-value="Number(edited('fontWeight'))"
                min="100"
                max="900"
                step="100"
                show-ticks="always"
                tick-size="4"
                :ticks="fontWeightTicks"
                thumb-label
                thumb-size="14"
                track-size="2"
                color="primary"
                track-color="grey-darken-2"
                class="mx-0 mt-4 mb-1"
                :label="$t('FontWeight')"
                @update:model-value="slide('fontWeight', $event)"
              />

              <v-combobox
                :model-value="edited('rowsPerPage')"
                :items="rowsPerPageItems"
                :label="$t('PageRows')"
                type="number"
                :suffix="$t('rows')"
                @update:model-value="typed('rowsPerPage', $event)"
                @blur="commit('rowsPerPage')"
                @keydown.enter="commit('rowsPerPage')"
              />

              <v-combobox
                :model-value="edited('valueWidth')"
                :items="valueWidthOptions"
                :label="$t('ValueWidth')"
                type="number"
                suffix="px"
                @update:model-value="typed('valueWidth', $event)"
                @blur="commit('valueWidth')"
                @keydown.enter="commit('valueWidth')"
              />

              <v-combobox
                :model-value="edited('textWidth')"
                :items="textWidthOptions"
                :label="$t('DescriptionWidth')"
                type="number"
                suffix="px"
                @update:model-value="typed('textWidth', $event)"
                @blur="commit('textWidth')"
                @keydown.enter="commit('textWidth')"
              />

              <v-combobox
                :model-value="edited('refreshInterval')"
                :items="refreshOptions"
                :label="$t('RefreshInterval')"
                type="number"
                :suffix="$t('seconds')"
                @update:model-value="typed('refreshInterval', $event)"
                @blur="commit('refreshInterval')"
                @keydown.enter="commit('refreshInterval')"
              />

              <v-combobox
                :model-value="edited('ackTimeout')"
                :items="ackTimeoutOptions"
                :label="$t('AckTimeout')"
                type="number"
                :suffix="$t('minutes')"
                @update:model-value="typed('ackTimeout', $event)"
                @blur="commit('ackTimeout')"
                @keydown.enter="commit('ackTimeout')"
              />

              <v-combobox
                :model-value="edited('shelveTimeout')"
                :items="shelveTimeoutOptions"
                :label="$t('ShelveTimeout')"
                type="number"
                :suffix="$t('minutes')"
                @update:model-value="typed('shelveTimeout', $event)"
                @blur="commit('shelveTimeout')"
                @keydown.enter="commit('shelveTimeout')"
              />
            </div>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>

    <v-card
      flat
      class="pl-4"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-card-title
            class="pb-0"
          >
            <div>
              <div class="text-h5">
                {{ $t('BlackoutSettings') }}
              </div>
            </div>
          </v-card-title>
          <v-card-actions class="pt-2">
            <div class="preferences__checkboxes pb-7">
              <v-checkbox
                v-model="blackoutStartNow"
                :label="$t('BlackoutStartNow')"
                hide-details
              />
            </div>
          </v-card-actions>
          <v-card-actions>
            <div class="preferences__fields">
              <v-combobox
                :model-value="edited('blackoutPeriod')"
                :items="blackoutPeriodOptions"
                :label="$t('BlackoutPeriod')"
                type="number"
                :suffix="$t('hours')"
                @update:model-value="typed('blackoutPeriod', $event)"
                @blur="commit('blackoutPeriod')"
                @keydown.enter="commit('blackoutPeriod')"
              />
            </div>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>

    <v-card flat>
      <v-row no-gutters>
        <v-col
          cols="12"
          sm="6"
          md="4"
        >
          <v-card-actions>
            <v-spacer />
            <v-btn
              color="blue-darken-1"
              variant="text"
              @click="reset"
            >
              {{ $t('Reset') }}
            </v-btn>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>
  </v-form>
</template>

<script>
import moment from 'moment'
import i18n from '@/plugins/i18n'
import debounce from 'lodash/debounce'

export default {
  data: () => ({
    mediumDateFormats: [
      'l',
      'L',
      'll',
      'LL',
      'ddd D MMM HH:mm',
      'lll',
      'llll',
      'LLL',
      'LLLL',
    ],
    longDateFormats: [
      'ddd D MMM, YYYY HH:mm:ss.SSS Z',
      'l hh:mm:ss.SSS A',
      'YYYY-MM-DD HH:mm:ss.SSS Z',
      'YYYY-MM-DD[T]HH:mm:ss.SSS[Z]',
    ],
    timeFormats: [
      'LT',
      'LTS',
      'hh:mm:ss.SSS A',
      'HH:mm',
      'HH:mm:ss',
      'HH:mm:ss.SSS',
      'HH:mm:ss.SSS Z',
    ],
    webSafeFontFamilies: [
      {text: 'Sintony', value: '"Sintony", Arial, sans-serif'},
      {text: 'Helvetica', value: '"Helvetica", Arial, sans-serif'},
      {text: 'Verdana', value: '"Verdana", Arial, sans-serif'},
      {text: 'Courier New', value: '"Courier New", Courier, monospace'},
      {text: 'Consolas', value: '"Consolas", Courier, monospace'},
      {text: 'Lucida Console', value: '"Lucida Console", Monaco, monospace'},
      {text: 'Andale Mono', value: '"Andale Mono", Courier, monospace'}
    ],
    fontSizeLabels: ['tiny', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'huge'],
    fontWeightLabels: [ 'thin', '', '', 'normal', '', '', 'bold', '', 'heavy'],
    valueWidthOptions: [50, 100, 150, 200],  // px
    textWidthOptions: [200, 400, 600, 800],  // px
    refreshOptions: [2, 5, 10, 30, 60],  // seconds
    ackTimeoutOptions: [0, 60, 120, 240, 480, 1440],  // minutes
    shelveTimeoutOptions: [60, 120, 240, 480, 1440],  // minutes
    blackoutPeriodOptions: [1, 2, 8, 24, 48],  // hours
    // values being edited in sliders and comboboxes, shown until the saved
    // preference comes back from the store
    draft: {}
  }),
  computed: {
    fontSizeTicks() {
      return Object.fromEntries(this.fontSizeLabels.map((label, i) => [10 + i, label]))
    },
    fontWeightTicks() {
      return Object.fromEntries(this.fontWeightLabels.map((label, i) => [100 + i * 100, label]))
    },
    languages() {
      return [
        { text: i18n.t('English'), value: 'en' },
        { text: i18n.t('French'), value: 'fr' },
        { text: i18n.t('German'), value: 'de' },
        { text: i18n.t('Turkish'), value: 'tr' }
      ]
    },
    timezoneOptions() {
      return [
        { text: i18n.t('UseLocal'), value: 'local' },
        { text: i18n.t('UseUTC'), value: 'utc' }
      ]
    },
    isLanguages: {
      get() {
        return this.$store.getters.getPreference('languagePref')
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {languagePref: value})
      }
    },
    isDark: {
      get() {
        return this.$store.getters.getPreference('isDark')
      },
      set(value) {
        this.$store.dispatch('toggle', ['isDark', value])
      }
    },
    isPlaySounds: {
      get() {
        return !this.$store.getters.getPreference('isMute')
      },
      set(value) {
        this.$store.dispatch('toggle', ['isMute', !value])
      }
    },
    computedDateFormats() {
      moment.locale(i18n.locale)
      let allDateFormats = [...new Set([
        this.$store.getters.getConfig('dates').mediumDate,
        ...this.mediumDateFormats,
        this.$store.getters.getConfig('dates').longDate,
        ...this.longDateFormats
      ])]
      return allDateFormats.map(f => ({text: moment().format(f), value: f}))
    },
    computedTimeFormats() {
      moment.locale(i18n.locale)
      let allTimeFormats = [...new Set([
        this.$store.getters.getConfig('dates').shortTime,
        ...this.timeFormats,
      ])]
      return allTimeFormats.map(f => ({text: moment().format(f), value: f}))
    },
    longDate: {
      get() {
        return (
          (this.$store.getters.getPreference('dates').longDate ||
            this.$store.getters.getConfig('dates').longDate)
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          dates: {longDate: value}
        })
      }
    },
    mediumDate: {
      get() {
        return (
          (this.$store.getters.getPreference('dates').mediumDate ||
            this.$store.getters.getConfig('dates').mediumDate)
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          dates: {mediumDate: value}
        })
      }
    },
    shortTime: {
      get() {
        return (
          (this.$store.getters.getPreference('dates').shortTime ||
            this.$store.getters.getConfig('dates').shortTime)
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          dates: {shortTime: value}
        })
      }
    },
    timezone: {
      get() {
        return this.$store.state.prefs.timezone
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          timezone: value
        })
      }
    },
    showAllowedEnvs: {
      get() {
        return this.$store.getters.getPreference('showAllowedEnvs')
      },
      set(value) {
        this.$store.dispatch('toggle', ['showAllowedEnvs', value])
      }
    },
    showNotesIcon: {
      get() {
        return this.$store.getters.getPreference('showNotesIcon')
      },
      set(value) {
        this.$store.dispatch('toggle', ['showNotesIcon', value])
      }
    },
    computedFontFamilies() {
      const defaultFontFamily = this.$store.getters.getConfig('font')['font-family']
      return [
        {text: defaultFontFamily.split(',')[0].replace(/"/g, ''), value: defaultFontFamily},
        // the configured font is often one of the web safe fonts, list it once
        ...this.webSafeFontFamilies.filter(f => f.value !== defaultFontFamily)
      ]
    },
    fontFamily: {
      get() {
        return (
          (this.$store.getters.getPreference('font')['font-family'] ||
            this.$store.getters.getConfig('font')['font-family'])
        )
      },
      set (value) {
        this.$store.dispatch('setUserPrefs', {
          font: {'font-family': value}
        })
      }
    },
    fontSize: {
      get() {
        return (
          (this.$store.getters.getPreference('font')['font-size'] ||
            this.$store.getters.getConfig('font')['font-size']).replace('px', '')
        )
      },
      set: debounce(function (value) {
        this.$store.dispatch('setUserPrefs', {
          font: {'font-size': value + 'px'}
        })
      }, 2000)
    },
    fontWeight: {
      get() {
        return (
          (this.$store.getters.getPreference('font')['font-weight'] ||
            this.$store.getters.getConfig('font')['font-weight'])
        )
      },
      set: debounce(function (value) {
        this.$store.dispatch('setUserPrefs', {
          font: {'font-weight': value}
        })
      }, 2000)
    },
    rowsPerPageItems() {
      return this.$store.state.alerts.pagination.rowsPerPageItems
    },
    rowsPerPage: {
      get() {
        return (
          (this.$store.getters.getPreference('rowsPerPage') ||
            this.$store.state.alerts.pagination.rowsPerPage))
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {rowsPerPage: value})
      }
    },
    valueWidth: {
      get() {
        return (
          (this.$store.getters.getPreference('valueWidth') ||
            this.$store.getters.getConfig('value_Width')))
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          valueWidth: value
        })
      }
    },
    textWidth: {
      get() {
        return (
          (this.$store.getters.getPreference('textWidth') ||
            this.$store.getters.getConfig('text_Width')))
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {
          textWidth: value
        })
      }
    },
    refreshInterval: {
      get() {
        return (
          (this.$store.getters.getPreference('refreshInterval') ||
            this.$store.getters.getConfig('refresh_interval')) / 1000
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {refreshInterval: value * 1000})
      }
    },
    ackTimeout: {
      get() {
        return (
          (this.$store.getters.getPreference('ackTimeout') ||
            this.$store.getters.getConfig('timeouts').ack) / 60
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {ackTimeout: value * 60})
      }
    },
    shelveTimeout: {
      get() {
        return (
          (this.$store.getters.getPreference('shelveTimeout') ||
            this.$store.getters.getConfig('timeouts').shelve) / 60
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {shelveTimeout: value * 60})
      }
    },
    blackoutStartNow: {
      get() {
        return this.$store.getters.getPreference('blackoutStartNow')
      },
      set(value) {
        this.$store.dispatch('toggle', ['blackoutStartNow', value])
      }
    },
    blackoutPeriod: {
      get() {
        return (
          (this.$store.getters.getPreference('blackoutPeriod') ||
            this.$store.getters.getConfig('blackouts').duration) / 60 / 60
        )
      },
      set(value) {
        this.$store.dispatch('setUserPrefs', {blackoutPeriod: value * 60 * 60})
      }
    }
  },
  created() {
    // a saved value coming back from the store replaces the edited one
    const edited = [
      'fontSize',
      'fontWeight',
      'rowsPerPage',
      'valueWidth',
      'textWidth',
      'refreshInterval',
      'ackTimeout',
      'shelveTimeout',
      'blackoutPeriod'
    ]
    edited.forEach(name => this.$watch(name, () => delete this.draft[name]))
  },
  mounted() {
    this.$store.dispatch('getUserPrefs')
  },
  methods: {
    edited(name) {
      return name in this.draft ? this.draft[name] : this[name]
    },
    slide(name, value) {
      // the slider moves at once, the (debounced) setter saves it later
      this.draft[name] = value
      this[name] = value
    },
    typed(name, value) {
      // an item picked from the list is saved at once; typed text (a string)
      // is saved on blur or enter, like the Vuetify 1.5 combobox did
      if (typeof value === 'number') {
        this.draft[name] = value
        if (value !== this[name]) this[name] = value
      } else {
        this.draft[name] = value ?? ''
      }
    },
    commit(name) {
      const text = this.draft[name]
      if (typeof text !== 'string') return
      const value = Number(text)
      if (text.trim() === '' || isNaN(value)) {
        delete this.draft[name]
        return
      }
      this.draft[name] = value
      if (value !== this[name]) this[name] = value
    },
    reset() {
      this.draft = {}
      this.$store.dispatch('resetUserPrefs')
    }
  }
}
</script>

<style>
.preferences .v-card-actions > .preferences__fields,
.preferences .v-card-actions > .preferences__checkboxes {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
}
/* Vuetify 1.5 slider: 16px between label and track, fill as thin as the
   track, grey tick labels */
.preferences .v-slider__label {
  margin-inline-end: 0;
}
.preferences .v-slider.v-input--horizontal .v-slider-track__fill {
  height: var(--v-slider-track-size);
}
.preferences .v-slider-track__tick-label {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
