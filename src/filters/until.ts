import moment from 'moment'

export default function until(value) {
  if (value) {
    return moment(String(value)).fromNow()
  }
}
