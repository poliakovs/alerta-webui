declare global {
  interface Window {
    dataLayer: Array<any>
    gtag: (...args: any[]) => void
  }
}

export let track = (_action: string, _params?: object) => {}

const GoogleAnalytics = {
  install(app, {trackingId, router}) {
    if (!trackingId) {
      track = () => {}
    } else {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${trackingId}`
      const head: HTMLElement = document.head!
      head.appendChild(script)

      function gtag(...args: any[]) {
        const dataLayer = (window.dataLayer = window.dataLayer || [])
        dataLayer.push(arguments)
      }
      gtag('js', new Date())
      gtag('config', trackingId)

      track = function (action: string, params?: object) {
        gtag('event', action, params)
      }

      router.afterEach(to => {
        gtag('config', trackingId, {page_path: to.fullPath})
      })
    }
    app.config.globalProperties.$track = track
  }
}

export default GoogleAnalytics
