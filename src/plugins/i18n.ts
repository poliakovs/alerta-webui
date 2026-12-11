import {createI18n} from 'vue-i18n'

// import file language from @/locales
import {en} from '@/locales/en'
import {fr} from '@/locales/fr'
import {de} from '@/locales/de'
import {tr} from '@/locales/tr'

const loadLocaleMessages = {
  en,
  fr,
  de,
  tr
}

// variable navigator language
let language = (navigator.languages && navigator.languages[0]) || navigator.language

if (language.length > 2) {
  language = language.split('-')[0]
  language = language.split('_')[0]
}

// variable i18n for translation
const plugin: any = createI18n({
  legacy: true,
  locale: language,
  fallbackLocale: 'en', // set fallback locale
  messages: loadLocaleMessages
})

// Preserve the small legacy API used by store modules and Options API data.
const i18n: any = plugin
i18n.t = (...args: any[]) => plugin.global.t(...args)
Object.defineProperty(i18n, 'locale', {
  get: () => plugin.global.locale,
  set: value => {
    plugin.global.locale = value
  }
})

export default i18n
