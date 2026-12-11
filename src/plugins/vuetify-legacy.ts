import * as VueRuntime from 'vue'
import * as components from 'vuetify/components'

const {cloneVNode, defineComponent, h} = VueRuntime as any

const LegacyContainer = defineComponent({
  name: 'LegacyContainer',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => h('div', attrs, slots.default?.())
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
      return () => h(Target, attrs, {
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
  })
}

const LegacyDialog = legacyActivator(components.VDialog, 'LegacyDialog')
const LegacyMenu = legacyActivator(components.VMenu, 'LegacyMenu')
const LegacyTooltip = legacyActivator(components.VTooltip, 'LegacyTooltip')

const LegacyDataTable = defineComponent({
  name: 'LegacyDataTable',
  inheritAttrs: false,
  setup(_props, {attrs, slots}) {
    return () => {
      const pagination: any = attrs.pagination || {}
      const headers = ((attrs.headers as any[]) || []).map(header => ({
        ...header,
        key: header.key || header.value
      }))
      const totalItems = Number(attrs.totalItems || 0)
      const Table = attrs.totalItems == null
        ? components.VDataTable
        : components.VDataTableServer

      const tableProps: any = {
        ...attrs,
        headers,
        itemValue: attrs.itemKey || 'id',
        modelValue: attrs.modelValue || attrs.value || [],
        returnObject: true,
        itemsPerPage: pagination.rowsPerPage || 20,
        page: pagination.page || 1,
        sortBy: pagination.sortBy
          ? [{key: pagination.sortBy, order: pagination.descending ? 'desc' : 'asc'}]
          : [],
        loading: Boolean(attrs.loading),
        'onUpdate:modelValue': (value: any[]) => {
          const update = (attrs['onUpdate:modelValue'] || attrs.onInput) as any
          update?.(value)
        },
        'onUpdate:options': (options: any) => {
          const update = attrs['onUpdate:pagination'] as any
          update?.({
            ...pagination,
            page: options.page,
            rowsPerPage: options.itemsPerPage,
            sortBy: options.sortBy?.[0]?.key || pagination.sortBy,
            descending: options.sortBy?.[0]?.order === 'desc'
          })
        }
      }

      if (attrs.totalItems != null) tableProps.itemsLength = totalItems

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
          return slots.items?.(legacySlotProps)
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
  VListTile: components.VListItem,
  VListTileAction: LegacyContainer,
  VListTileAvatar: components.VAvatar,
  VListTileContent: LegacyContainer,
  VListTileSubTitle: components.VListItemSubtitle,
  VListTileTitle: components.VListItemTitle,
  VMenu: LegacyMenu,
  VSubheader: components.VListSubheader,
  VTabItem: components.VWindowItem,
  VTabsItems: components.VWindow,
  VToolbarItems: LegacyContainer,
  VToolbarSideIcon: components.VAppBarNavIcon,
  VTooltip: LegacyTooltip
}
