import * as VueRuntime from 'vue'

// Run Vue 3 dependencies natively while legacy Alerta templates are migrated.
(VueRuntime as any).configureCompat({
  MODE: 3,
  ATTR_FALSE_VALUE: true,
  COMPONENT_V_MODEL: true,
  CUSTOM_DIR: true,
  FILTERS: true,
  GLOBAL_EXTEND: true,
  GLOBAL_SET: true,
  GLOBAL_DELETE: true,
  GLOBAL_PROTOTYPE: true,
  INSTANCE_EVENT_EMITTER: true,
  INSTANCE_EVENT_HOOKS: true,
  INSTANCE_SCOPED_SLOTS: true,
  OPTIONS_BEFORE_DESTROY: true,
  OPTIONS_DESTROYED: true
})
