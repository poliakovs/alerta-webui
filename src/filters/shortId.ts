export default function shortId(value) {
  if (value) {
    return String(value).substring(0, 8)
  }
}
