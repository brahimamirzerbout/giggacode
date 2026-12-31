import { Effect } from "effect"
import { define } from "@opencode/plugin/effect/plugin"
import { Npm } from "@giggacode/util/npm"
import { loadSDKFactory } from "./sdk-factory.js"

export const DynamicProviderPlugin = define({
  id: "giggacode.provider.dynamic",
  effect: Effect.fn(function* (ctx) {
    const npm = yield* Npm.Service
    yield* ctx.aisdk.hook(
      "sdk",
      Effect.fn(function* (evt) {
        if (evt.sdk) return

        evt.sdk = (yield* loadSDKFactory(npm, evt.package))(evt.options)
      }),
    )
  }),
})
