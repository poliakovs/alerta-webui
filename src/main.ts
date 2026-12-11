import './compat'
import bootstrap from './services/config'

import * as VueRuntime from 'vue'

import {createStore} from './store'
import {createRouter} from './router'
import axios from 'axios'
import {makeStore} from '@/store/modules/auth.store'
import {makeInterceptors} from '@/services/api/interceptors'
import {vueAuth} from '@/services/auth'
import GoogleAnalytics from '@/plugins/analytics'
import i18n from '@/plugins/i18n'
import vuetify from '@/plugins/vuetify'

import App from './App.vue'

import '@/directives/hasPerms'

import '@/filters/capitalize'
import '@/filters/date'
import '@/filters/days'
import '@/filters/hhmmss'
import '@/filters/shortId'
import '@/filters/splitCaps'
import '@/filters/timeago'
import '@/filters/until'

export const store = createStore()
const createApp = (VueRuntime as any).createApp

bootstrap.getConfig().then(config => {
  store.dispatch('updateConfig', config)
  store.dispatch('alerts/setFilter', config.filter)
  store.registerModule('auth', makeStore(vueAuth(config)))
  axios.defaults.baseURL = config.endpoint

  const router = createRouter(config.base_path, store)

  const interceptors = makeInterceptors(router)
  axios.interceptors.request.use(interceptors.requestIdHeader, undefined)
  axios.interceptors.response.use(undefined, interceptors.interceptErrors)
  axios.interceptors.response.use(undefined, interceptors.redirectToLogin)

  const app = createApp(App)
  app.config.globalProperties.$config = config
  app.config.globalProperties.$http = axios
  app.use(store)
  app.use(router)
  app.use(i18n)
  app.use(vuetify)
  app.use(GoogleAnalytics, {
    trackingId: config.tracking_id,
    router
  })
  app.mount('#app')
})
