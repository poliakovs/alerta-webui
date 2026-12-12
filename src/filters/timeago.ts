import moment from 'moment'

export default function timeago(value) {
  if (value) {
    return moment(String(value)).fromNow()
  }
}
