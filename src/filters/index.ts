import capitalize from './capitalize'
import date from './date'
import days from './days'
import hhmmss from './hhmmss'
import shortId from './shortId'
import splitCaps from './splitCaps'
import timeago from './timeago'
import until from './until'

// Vue 3 removed template filters. These helpers are exposed to templates as
// `$filters.name(value, ...args)` and can be imported directly in scripts.
export const filters = {
  capitalize,
  date,
  days,
  hhmmss,
  shortId,
  splitCaps,
  timeago,
  until
}

export type Filters = typeof filters

export default filters
