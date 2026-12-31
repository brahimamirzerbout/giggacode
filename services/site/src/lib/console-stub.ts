import type { install } from "./console-api"

/** Set when a visitor quits GiggaCode Lite: it no longer starts on its own in this browser until giggacode.try(). */
export const liteQuitKey = "giggacode-lite-quit"

/**
 * window.giggacode before anyone uses it: one line in the console, and a getter that loads the console
 * API (console-api.ts) the first time `giggacode` is read there. Until it has loaded, a call on any
 * path (giggacode.help(), giggacode.install.pick()) waits for it, so the first command typed works.
 * On desktop, Text.js's onConsoleIntent also starts GiggaCode Lite once the visitor shows they want
 * the console (console-api.ts).
 */
export function installConsoleStub() {
  if (Object.hasOwn(window, "giggacode")) return
  let loading: Promise<ReturnType<typeof install>> | undefined
  const load = () =>
    (loading ??= import("./console-api").then((module) => {
      delete (window as { giggacode?: unknown }).giggacode
      return module.install()
    }))
  let greeted = false
  const greet = () =>
    void load().then((loaded) => {
      if (greeted) return
      greeted = true
      loaded.greet()
    })
  const later = (path: string[]): unknown =>
    new Proxy(() => {}, {
      // Never a thenable, so `await giggacode` doesn't wait forever.
      get: (_, key) => (typeof key === "string" && key !== "then" ? later([...path, key]) : undefined),
      apply: (_, __, args: unknown[]) =>
        load().then((loaded) =>
          (
            path.reduce<unknown>((object, key) => (object as Record<string, unknown>)[key], loaded.api) as (
              ...args: unknown[]
            ) => unknown
          )(...args),
        ),
    })
  Object.defineProperty(window, "giggacode", {
    configurable: true,
    get: () => {
      greet()
      return later([])
    },
  })
  console.log("Type giggacode to install, download or try GiggaCode from here.")
  if (matchMedia("(hover: none) and (pointer: coarse)").matches || localStorage.getItem(liteQuitKey)) return
  void import("@textjs/core/experimental").then((textjs) =>
    textjs.onConsoleIntent(
      // Settings › Other › Console API removes window.giggacode when it's turned off, and Lite may have
      // been started by hand and quit since this page loaded. If Lite can't load, the greeting shows.
      (event) =>
        Object.hasOwn(window, "giggacode") &&
        !localStorage.getItem(liteQuitKey) &&
        void load().then((loaded) => loaded.startLite(event.reason).catch(greet)),
      { engageSelector: false },
    ),
    () => undefined,
  )
}
