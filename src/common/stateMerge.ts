// Deep-merge `value` into a reactive state object, keeping nested objects that
// already exist so components watching them stay subscribed. Replaces the Vue 2
// only `vue-object-merge` package: Vue 3 reactivity tracks new keys on plain
// assignment, so `Vue.set` is no longer needed.
export default function stateMerge(state: object, value: unknown, propName?: string, ignoreNull = false): void {
  if (
    Object.prototype.toString.call(value) === '[object Object]' &&
    (propName == null || Object.prototype.hasOwnProperty.call(state, propName))
  ) {
    const target = propName == null ? state : state[propName]
    if (target != null) {
      for (const prop in value as object) {
        stateMerge(target, (value as object)[prop], prop, ignoreNull)
      }
      return
    }
  }
  if ((!ignoreNull || value !== null) && propName != null) {
    state[propName] = value
  }
}
