import * as VueRuntime from 'vue'
import * as components from 'vuetify/components'

const {cloneVNode, defineComponent, Fragment, h, ref} = VueRuntime as any

const LegacyContainer = defineComponent({
  name: 'LegacyContainer',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => h('div', attrs, slots.default?.())
  }
})

function legacyContainer(name: string, className: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, {attrs, slots}) {
      return () => h('div', {...attrs, class: [className, attrs.class]}, slots.default?.())
    }
  })
}

const LegacyListTileAction = legacyContainer('LegacyListTileAction', 'legacy-list-tile__action')
const LegacyListTileContent = legacyContainer('LegacyListTileContent', 'legacy-list-tile__content')

const LegacyListTile = defineComponent({
  name: 'LegacyListTile',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => h(components.VListItem as any, {
      ...attrs,
      class: ['legacy-list-tile', attrs.class]
    }, slots)
  }
})

const LegacyFlex = defineComponent({
  name: 'LegacyFlex',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => {
      const columnProps: any = {...attrs}

      for (const key of Object.keys(columnProps)) {
        const match = key.match(/^(xs|sm|md|lg|xl)(\d{1,2})$/)
        if (!match) continue

        const [, breakpoint, width] = match
        delete columnProps[key]
        if (breakpoint === 'xs') columnProps.cols = Number(width)
        else columnProps[breakpoint] = Number(width)
      }

      return h(components.VCol as any, columnProps, slots)
    }
  }
})

const LegacyLayout = defineComponent({
  name: 'LegacyLayout',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => {
      const rowProps: any = {...attrs}
      delete rowProps.wrap
      return h(components.VRow as any, rowProps, slots)
    }
  }
})

function legacyActivator(Target: any, name: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, {attrs, slots}) {
      return () => {
        const targetProps: any = {...attrs}
        const modelValue = attrs.modelValue ?? attrs.value
        const updateModel = (attrs['onUpdate:modelValue'] || attrs.onInput) as any

        delete targetProps.value
        delete targetProps.onInput
        if (modelValue !== undefined) targetProps.modelValue = modelValue
        if (updateModel) targetProps['onUpdate:modelValue'] = updateModel

        return h(Target, targetProps, {
          ...slots,
          activator: (slotProps: any) => {
            const content = slots.activator?.({
              ...slotProps,
              attrs: slotProps.props,
              on: {}
            })
            const children = Array.isArray(content) ? content : content ? [content] : []
            return children.map(child => cloneVNode(child, slotProps.props, true))
          }
        })
      }
    }
  })
}

export const LegacyDialog = legacyActivator(components.VDialog, 'LegacyDialog')
const LegacyMenu = legacyActivator(components.VMenu, 'LegacyMenu')
const LegacyTooltip = legacyActivator(components.VTooltip, 'LegacyTooltip')

export const LegacyNavigationDrawer = defineComponent({
  name: 'LegacyNavigationDrawer',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => {
      const drawerProps: any = {...attrs}
      const modelValue = attrs.modelValue ?? attrs.value
      const updateModel = (attrs['onUpdate:modelValue'] || attrs.onInput) as any

      delete drawerProps.value
      delete drawerProps.onInput
      delete drawerProps.right
      if (modelValue !== undefined) drawerProps.modelValue = modelValue
      if (updateModel) drawerProps['onUpdate:modelValue'] = updateModel
      if (attrs.location == null && attrs.right !== undefined) drawerProps.location = 'right'

      return h(components.VNavigationDrawer as any, drawerProps, slots)
    }
  }
})

export const LegacyTabItem = defineComponent({
  name: 'LegacyTabItem',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => h(components.VWindowItem as any, attrs, slots)
  }
})

function flattenVNodes(nodes: any[]): any[] {
  return nodes.flatMap(node =>
    node?.type === Fragment && Array.isArray(node.children)
      ? flattenVNodes(node.children)
      : [node]
  )
}

export const LegacyTabs = defineComponent({
  name: 'LegacyTabs',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    const activeTab = ref(0)

    return () => {
      const children = flattenVNodes(slots.default?.() || [])
      const items = children.filter(child => {
        const typeName = child?.type?.name || child?.type?.__name
        return child?.type === LegacyTabItem ||
          ['LegacyTabItem', 'VTabItem', 'VWindowItem'].includes(typeName) ||
          (child?.props && ('reverse-transition' in child.props || 'reverseTransition' in child.props))
      })
      const tabs = children.filter(child => !items.includes(child))
      const externalValue = attrs.modelValue ?? attrs.value
      if (externalValue != null && externalValue !== activeTab.value) {
        activeTab.value = externalValue
      }
      const modelValue = activeTab.value
      const updateModel = (attrs['onUpdate:modelValue'] || attrs.onInput) as any
      const selectTab = (value: any) => {
        activeTab.value = value
        updateModel?.(value)
      }

      const tabBar = h(components.VTabs as any, {
        ...attrs,
        modelValue,
        'onUpdate:modelValue': selectTab
      }, {default: () => tabs})

      if (!items.length) return tabBar

      return h(Fragment, null, [
        tabBar,
        h(components.VWindow as any, {
          modelValue,
          'onUpdate:modelValue': selectTab
        }, {default: () => items})
      ])
    }
  }
})

export const LegacyDataTable = defineComponent({
  name: 'LegacyDataTable',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    const allItemsSelected = ref(false)

    return () => {
      const pagination: any = attrs.pagination || {}
      const headers = ((attrs.headers as any[]) || []).map(header => ({
        ...header,
        title: header.title || header.text || '',
        key: header.key || header.value
      }))
      const totalItemsValue = attrs.totalItems ?? attrs['total-items']
      const hasTotalItems = totalItemsValue != null
      const totalItems = Number(totalItemsValue || 0)
      const rowsPerPageItems = attrs.rowsPerPageItems || attrs['rows-per-page-items']
      const itemsPerPageOptions = [...((rowsPerPageItems as any[]) || [10, 25, 50])]
      if (!itemsPerPageOptions.some(option => (typeof option === 'number' ? option : option.value) === 100)) {
        itemsPerPageOptions.push(100)
      }
      if (!itemsPerPageOptions.some(option => (typeof option === 'number' ? option : option.value) === -1)) {
        itemsPerPageOptions.push(-1)
      }
      const hideActions = attrs.hideActions ?? attrs['hide-actions']
      const Table = hasTotalItems ? components.VDataTableServer : components.VDataTable
      const legacyPageSize = (itemsPerPage: number) =>
        hasTotalItems && itemsPerPage === -1 ? Math.max(totalItems, 1) : itemsPerPage
      const updatePagination = (changes: any) => {
        const update = (attrs['onUpdate:pagination'] || attrs.onUpdatePagination) as any
        update?.({...pagination, ...changes})
      }

      const tableProps: any = {
        ...attrs,
        headers,
        itemValue: attrs.itemKey || attrs['item-key'] || 'id',
        modelValue: attrs.modelValue || attrs.value || [],
        showSelect: [
          attrs.showSelect,
          attrs['show-select'],
          attrs.selectAll,
          attrs['select-all']
        ].some(value => value === '' || value === true),
        returnObject: true,
        itemsPerPage: allItemsSelected.value ? -1 : pagination.rowsPerPage || 20,
        itemsPerPageOptions,
        hideDefaultFooter: hideActions != null && hideActions !== false,
        page: pagination.page || 1,
        sortBy: pagination.sortBy
          ? [{key: pagination.sortBy, order: pagination.descending ? 'desc' : 'asc'}]
          : [],
        loading: Boolean(attrs.loading),
        'onUpdate:modelValue': (value: any[]) => {
          const update = (attrs['onUpdate:modelValue'] || attrs.onInput) as any
          update?.(value)
        },
        'onUpdate:itemsPerPage': (itemsPerPage: number) => {
          allItemsSelected.value = itemsPerPage === -1
          updatePagination({page: 1, rowsPerPage: legacyPageSize(itemsPerPage)})
        },
        'onUpdate:page': (page: number) => updatePagination({page}),
        'onUpdate:sortBy': (sortBy: any[]) => updatePagination({
          sortBy: sortBy?.[0]?.key || pagination.sortBy,
          descending: sortBy?.[0]?.order === 'desc'
        }),
        'onUpdate:options': (options: any) => {
          allItemsSelected.value = options.itemsPerPage === -1
          updatePagination({
            page: options.itemsPerPage === -1 ? 1 : options.page,
            rowsPerPage: legacyPageSize(options.itemsPerPage),
            sortBy: options.sortBy?.[0]?.key || pagination.sortBy,
            descending: options.sortBy?.[0]?.order === 'desc'
          })
        }
      }

      if (hasTotalItems) tableProps.itemsLength = totalItems

      return h(Table as any, tableProps, {
        item: (slotProps: any) => {
          const legacySlotProps: any = {
            ...slotProps,
            item: slotProps.item?.raw || slotProps.item
          }
          Object.defineProperty(legacySlotProps, 'selected', {
            enumerable: true,
            get: () => slotProps.isSelected?.(slotProps.internalItem) || false,
            set: (selected: boolean) => {
              if (selected !== legacySlotProps.selected) {
                slotProps.toggleSelect?.(slotProps.internalItem)
              }
            }
          })
          const content = slots.items?.(legacySlotProps)
          const children = Array.isArray(content) ? content : content ? [content] : []
          const hasLegacyRow = children.length === 1 && children[0]?.type === 'tr'

          return hasLegacyRow ? children[0] : h('tr', null, children)
        },
        'no-data': () => slots['no-data']?.(),
        loading: () => slots.loading?.()
      })
    }
  }
})

export const legacyAliases = {
  VContent: components.VMain,
  VDataTable: LegacyDataTable,
  VDialog: LegacyDialog,
  VFlex: LegacyFlex,
  VLayout: LegacyLayout,
  VListTile: LegacyListTile,
  VListTileAction: LegacyListTileAction,
  VListTileAvatar: components.VAvatar,
  VListTileContent: LegacyListTileContent,
  VListTileSubTitle: components.VListItemSubtitle,
  VListTileTitle: components.VListItemTitle,
  VMenu: LegacyMenu,
  VNavigationDrawer: LegacyNavigationDrawer,
  VSubheader: components.VListSubheader,
  VTabItem: LegacyTabItem,
  VTabs: LegacyTabs,
  VTabsItems: components.VWindow,
  VToolbarItems: LegacyContainer,
  VToolbarSideIcon: components.VAppBarNavIcon,
  VTooltip: LegacyTooltip
}
