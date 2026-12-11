import '@/compat'
import {mount} from '@vue/test-utils'
import {LegacyDataTable} from '@/plugins/vuetify-legacy'
import vuetify from '@/plugins/vuetify'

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
        'onUpdate:pagination': updatePagination
      },
      global: {plugins: [vuetify]}
    })

    const table = wrapper.findComponent({name: 'VDataTableServer'})
    expect(table.exists()).toBe(true)
    expect(table.props('itemsLength')).toBe(125)
    expect(table.props('itemsPerPageOptions')).toEqual([10, 20, 50, 100])

    table.vm.$emit('update:itemsPerPage', 50)
    await wrapper.vm.$nextTick()

    expect(updatePagination).toHaveBeenCalledWith({
      page: 1,
      rowsPerPage: 50
    })
  })
})
