import {Store} from 'vuex'
import {Filters} from '@/filters'

declare module 'vue' {
  interface ComponentCustomProperties {
    $config: any
    $filters: Filters
    $http: any
    $store: Store<any>
    $track: (action: string, params?: object) => void
  }
}

export {}
