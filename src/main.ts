import bootstrap from './services/config'

import {createApp} from 'vue'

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

import hasPerms from '@/directives/hasPerms'
import filters from '@/filters'

export const store = createStore()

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
  app.config.globalProperties.$filters = filters
  app.directive('has-perms', hasPerms)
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
