import moment from 'moment'

export default function hhmmss(value) {
  function pad(s) {
    return ('0' + s).slice(-2)
  }
  if (value) {
    const duration = moment.duration(value, 'seconds')
    const seconds = pad(duration.seconds())
    const minutes = pad(duration.minutes())
    const hours = Math.floor(duration.as('h'))
    return `${hours}:${minutes}:${seconds}`
  }
}
