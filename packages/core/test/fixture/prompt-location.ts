import type { FileSystem } from "@giggacode/core/filesystem"
import { Bus } from "@giggacode/core/bus"
import { Image } from "@giggacode/core/image"
import { LocationServiceMap } from "@giggacode/core/location-service-map"
import { makeLocationServiceMap } from "./location-service-map"
import type { LocationServices } from "@giggacode/core/location-services"
import { Plugin } from "@giggacode/core/plugin"
import { PluginHooks } from "@giggacode/core/plugin/hooks"
import { Skill } from "@giggacode/core/skill"
import type { Location } from "@giggacode/schema/location"
import { makeGlobalNode } from "@giggacode/util/effect/app-node"
import { LayerNode } from "@giggacode/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* makeLocationServiceMap(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
