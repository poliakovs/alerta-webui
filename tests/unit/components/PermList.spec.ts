import {shallowMount} from '@vue/test-utils'
import {createStore} from 'vuex'
import PermList from '@/components/PermList.vue'
import i18n from '@/plugins/i18n'
import vuetify from '@/plugins/vuetify'

describe('PermList', () => {
  it('offers every server scope when authentication is optional', () => {
    const store = createStore({
      state: {refresh: false},
      getters: {
        getConfig: () => (key: string) => key === 'auth_required' ? false : null
      },
      modules: {
        perms: {
          namespaced: true,
          state: {
            isLoading: false,
            permissions: [],
            scopes: ['write:alerts', 'read:alerts', 'admin:perms']
          },
          actions: {
            getPerms() {},
            getScopes() {}
          }
        },
        auth: {
          namespaced: true,
          getters: {
            scopes: () => []
          }
        }
      }
    })

    const wrapper = shallowMount(PermList, {
      global: {
        plugins: [store, i18n, vuetify],
        mocks: {
          $store: store,
          $t: i18n.t.bind(i18n)
        }
      }
    })

    expect((wrapper.vm as any).allowedScopes).toEqual([
      'admin:perms',
      'read:alerts',
      'write:alerts'
    ])
  })
})
