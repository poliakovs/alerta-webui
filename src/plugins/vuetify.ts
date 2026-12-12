import 'vuetify/styles'
import {createVuetify} from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import {aliases, md} from 'vuetify/iconsets/md'
import {en} from 'vuetify/locale'
// after the component imports, so these overrides load after Vuetify's own CSS
import '@/assets/css/vuetify-theme.css'

// Defaults that keep the look and behaviour of the Vuetify 1.5 UI this app was
// designed with; component templates should only override them where needed.
const legacyInput = {
  variant: 'underlined',
  color: 'primary'
}

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          // Vuetify 1.5 light application background (grey lighten-5)
          background: '#fafafa',
          primary: '#3f51b5',
          secondary: '#2196f3',
          accent: '#ffa726',
          error: '#ff5252',
          info: '#2196f3',
          success: '#4caf50',
          warning: '#ffc107'
        }
      },
      dark: {
        dark: true,
        colors: {
          background: '#303030',
          surface: '#424242',
          primary: '#3f51b5',
          secondary: '#2196f3',
          accent: '#ffa726',
          error: '#ff5252',
          info: '#2196f3',
          success: '#4caf50',
          warning: '#ffc107'
        }
      }
    }
  },
  defaults: {
    VAutocomplete: legacyInput,
    VCombobox: legacyInput,
    VSelect: legacyInput,
    VTextField: legacyInput,
    VTextarea: legacyInput,
    // Vuetify 1.5 selection controls defaulted to the accent colour
    VCheckbox: {color: 'accent', density: 'compact'},
    VSwitch: {color: 'accent', inset: false, density: 'compact'},
    VRadioGroup: {color: 'accent', density: 'compact'},
    VChip: {variant: 'flat'},
    VDataTable: {
      // Vuetify 1.5 showed arrow_drop_down for ascending and flipped it for descending
      sortAscIcon: 'arrow_drop_down',
      sortDescIcon: 'arrow_drop_up'
    },
    VDataTableServer: {
      sortAscIcon: 'arrow_drop_down',
      sortDescIcon: 'arrow_drop_up'
    },
    VNavigationDrawer: {width: 300},
    VTabs: {sliderColor: 'accent', color: undefined}
  },
  locale: {
    locale: 'en',
    messages: {
      en: {
        ...en,
        dataFooter: {...en.dataFooter, itemsPerPageText: 'Rows per page:'},
        dataIterator: {...en.dataIterator, loadingText: 'Loading...'}
      }
    }
  },
  icons: {
    aliases,
    defaultSet: 'md',
    sets: {md}
  }
})
