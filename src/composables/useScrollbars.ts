import { OverlayScrollbars } from 'overlayscrollbars'
import type { App } from 'vue'

export function installScrollbars(app: App) {
  const desktop = matchMedia('(pointer: fine) and (forced-colors: none)')
  const targets = new Set<HTMLElement>()

  function sync(target: HTMLElement) {
    if (!desktop.matches) {
      OverlayScrollbars(target)?.destroy()
      return
    }

    // Keep the original scroll target for window navigation, sticky tabs and image panning.
    OverlayScrollbars(
      { target, elements: { viewport: target } },
      {
        scrollbars: {
          theme: 'os-theme-almanac',
          autoHide: 'scroll',
          autoHideDelay: 900,
          clickScroll: 'instant',
        },
      },
    )
  }

  function mount(target: HTMLElement) {
    targets.add(target)
    sync(target)
  }

  function unmount(target: HTMLElement) {
    targets.delete(target)
    OverlayScrollbars(target)?.destroy()
  }

  const refresh = () => targets.forEach(sync)
  app.directive('scrollbars', { mounted: mount, beforeUnmount: unmount })
  mount(document.body)
  desktop.addEventListener('change', refresh)
  app.onUnmount(() => {
    desktop.removeEventListener('change', refresh)
    targets.forEach(unmount)
  })
}
