import 'vuetify/styles'
import {createVuetify} from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import {aliases, md} from 'vuetify/iconsets/md'
import {legacyAliases} from './vuetify-legacy'

// Alerta templates still need Vue 2 v-model compatibility, but Vuetify 3's
// internal components must receive modelValue/update:modelValue unchanged.
Object.values(components).forEach((component: any) => {
  component.compatConfig = {
    ...component.compatConfig,
    COMPONENT_V_MODEL: false
  }
})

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
