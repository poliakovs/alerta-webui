import 'vuetify/styles'
import {createVuetify} from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import {aliases, md} from 'vuetify/iconsets/md'
import {legacyAliases} from './vuetify-legacy'

export default createVuetify({
  aliases: legacyAliases,
  components,
  directives,
  theme: {
    themes: {
      light: {
        colors: {
          primary: '#3f51b5',
          secondary: '#2196f3',
          accent: '#ffa726'
        }
      }
    }
  },
  icons: {
    aliases,
    defaultSet: 'md',
    sets: {md}
  }
})
