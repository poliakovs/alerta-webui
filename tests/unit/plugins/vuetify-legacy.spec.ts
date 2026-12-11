import '@/compat'
import * as VueRuntime from 'vue'
import {mount} from '@vue/test-utils'
import {
  LegacyDataTable,
  LegacyDialog,
  LegacyNavigationDrawer,
  LegacyTabItem,
  LegacyTabs
} from '@/plugins/vuetify-legacy'
import {VApp, VTab} from 'vuetify/components'
import vuetify from '@/plugins/vuetify'

const {h} = VueRuntime as any

;(globalThis as any).visualViewport = {
  width: 1024,
  height: 768,
  offsetLeft: 0,
  offsetTop: 0,
  addEventListener: () => undefined,
  removeEventListener: () => undefined
}

describe('LegacyDataTable', () => {
  it('maps server pagination and page-size updates to the legacy API', async () => {
    const updatePagination = jest.fn()
    const wrapper = mount(LegacyDataTable, {
      attrs: {
        headers: [{text: 'Event', value: 'event'}],
        items: [],
        pagination: {page: 2, rowsPerPage: 20},
        'total-items': 125,
        'rows-per-page-items': [10, 20, 50, 100],
        'select-all': true,
        'onUpdate:pagination': updatePagination
      },
      global: {plugins: [vuetify]}
    })

    const table = wrapper.findComponent({name: 'VDataTableServer'})
    expect(table.exists()).toBe(true)
    expect(table.props('itemsLength')).toBe(125)
    expect(table.props('showSelect')).toBe(true)
    expect(table.props('itemsPerPageOptions')).toEqual([10, 20, 50, 100, -1])
    expect(table.props('headers')).toEqual([
      {text: 'Event', title: 'Event', value: 'event', key: 'event'}
    ])

    table.vm.$emit('update:itemsPerPage', 50)
    await wrapper.vm.$nextTick()

    expect(updatePagination).toHaveBeenCalledWith({
      page: 1,
      rowsPerPage: 50
    })

    table.vm.$emit('update:itemsPerPage', -1)
    await wrapper.vm.$nextTick()

    expect(updatePagination).toHaveBeenLastCalledWith(expect.objectContaining({
      page: 1,
      rowsPerPage: 125
    }))
    expect(table.props('itemsPerPage')).toBe(-1)
  })

  it('wraps legacy table cells in one row per item', () => {
    const wrapper = mount(LegacyDataTable, {
      attrs: {
        headers: [{text: 'Name', value: 'name'}],
        items: [{id: 'one', name: 'First'}, {id: 'two', name: 'Second'}],
        pagination: {page: 1, rowsPerPage: 20}
      },
      slots: {
        items: ({item}: any) => h('td', item.name)
      },
      global: {plugins: [vuetify]}
    })

    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows.map(row => row.text())).toEqual(['First', 'Second'])
  })

  it('opens the page-size selector with the configured choices', async () => {
    const updatePagination = jest.fn()
    const wrapper = mount(LegacyDataTable, {
      attachTo: document.body,
      attrs: {
        headers: [{text: 'Name', value: 'name'}],
        items: [{id: 'one', name: 'First'}],
        pagination: {page: 1, rowsPerPage: 20},
        'rows-per-page-items': [10, 20, 30, 40, 50],
        'onUpdate:pagination': updatePagination
      },
      slots: {
        items: ({item}: any) => h('td', item.name)
      },
      global: {plugins: [vuetify]}
    })

    await wrapper.find('.v-data-table-footer .v-field').trigger('mousedown')
    await wrapper.vm.$nextTick()

    const choices = Array.from(document.body.querySelectorAll('.v-overlay--active .v-list-item-title'))
      .map(item => item.textContent)
    expect(choices).toEqual(['10', '20', '30', '40', '50', '100', 'All'])

    const allOption = Array.from(document.body.querySelectorAll('.v-overlay--active .v-list-item'))
      .find(item => item.textContent === 'All') as HTMLElement
    allOption.click()
    await wrapper.vm.$nextTick()

    expect(updatePagination).toHaveBeenCalledWith({page: 1, rowsPerPage: -1})

    wrapper.unmount()
  })
})

describe('LegacyDialog', () => {
  it('maps the legacy value/input model to Vuetify 3', async () => {
    const onInput = jest.fn()
    const wrapper = mount(LegacyDialog, {
      attrs: {value: true, onInput},
      global: {plugins: [vuetify]}
    })

    const dialog = wrapper.findComponent({name: 'VDialog'})
    expect(dialog.props('modelValue')).toBe(true)

    dialog.vm.$emit('update:modelValue', false)
    await wrapper.vm.$nextTick()

    expect(onInput).toHaveBeenCalledWith(false)
  })
})

describe('LegacyNavigationDrawer', () => {
  it('maps the legacy value and right-side placement to Vuetify 3', async () => {
    const onInput = jest.fn()
    const wrapper = mount(VApp, {
      slots: {
        default: () => h(LegacyNavigationDrawer, {value: true, right: true, onInput})
      },
      global: {plugins: [vuetify]}
    })

    const drawer = wrapper.findComponent({name: 'VNavigationDrawer'})
    expect(drawer.props('modelValue')).toBe(true)
    expect(drawer.props('location')).toBe('right')

    drawer.vm.$emit('update:modelValue', false)
    await wrapper.vm.$nextTick()

    expect(onInput).toHaveBeenCalledWith(false)
  })
})

describe('LegacyTabs', () => {
  it('selects the first legacy tab when its model is null', async () => {
    const onInput = jest.fn()
    const wrapper = mount(LegacyTabs, {
      attrs: {value: null, onInput},
      slots: {
        default: () => [
          h(VTab, null, () => 'Details'),
          h(LegacyTabItem, null, () => h('div', 'Detail content')),
          h(VTab, null, () => 'History'),
          h(LegacyTabItem, null, () => h('div', 'History content'))
        ]
      },
      global: {plugins: [vuetify]}
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.findComponent({name: 'VTabs'}).props('modelValue')).toBe(0)
    expect(wrapper.findComponent({name: 'VWindow'}).props('modelValue')).toBe(0)
    expect(wrapper.text()).toContain('Detail content')

    await wrapper.findAllComponents(VTab)[1].trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.findComponent({name: 'VTabs'}).props('modelValue')).toBe(1)
    expect(wrapper.findComponent({name: 'VWindow'}).props('modelValue')).toBe(1)
    expect(wrapper.text()).toContain('History content')
    expect(onInput).toHaveBeenCalledWith(1)
  })
})
