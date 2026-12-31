import fs from "fs/promises"
import path from "path"
import { describe, expect } from "bun:test"
import { Effect, Layer, Schema } from "effect"
import { Config } from "@giggacode/core/config"
import { ConfigPluginSource } from "@giggacode/core/config/plugin/source"
import { AppNodeBuilder } from "@giggacode/core/effect/app-node-builder"
import { Watcher } from "@giggacode/core/filesystem/watcher"
import { Location } from "@giggacode/core/location"
import { AbsolutePath } from "@giggacode/core/schema"
import { Document, Info } from "@giggacode/schema/config"
import { FSUtil } from "@giggacode/util/fs-util"
import { Global } from "@giggacode/util/global"
import { LayerNode } from "@giggacode/util/effect/layer-node"
import { location } from "../fixture/location"
import { tmpdir } from "../fixture/tmpdir"
import { testEffect } from "../lib/effect"

const it = testEffect(Layer.merge(AppNodeBuilder.build(LayerNode.group([FSUtil.node])), Watcher.testLayer))
const decode = Schema.decodeUnknownSync(Info)

const load = (directory: string, home: string, plugins: readonly unknown[]) =>
  Effect.gen(function* () {
    const source = yield* ConfigPluginSource.Service
    return yield* source.operations()
  }).pipe(
    Effect.scoped,
    Effect.provide(ConfigPluginSource.layer),
    Effect.provide(Config.testLayer([new Document({ type: "document", info: decode({ plugins }) })])),
    Effect.provideService(Global.Service, Global.Service.of({ ...Global.make(), home })),
    Effect.provideService(Location.Service, Location.Service.of(location({ directory: AbsolutePath.make(directory) }))),
  )

describe("ConfigPluginSource", () => {
  it.live("expands ~ and ~/ plugin paths to the home directory", () =>
    Effect.acquireDisposable(Effect.promise(() => tmpdir())).pipe(
      Effect.flatMap((tmp) =>
        Effect.gen(function* () {
          const home = path.join(tmp.path, "home")
          const plugin = path.join(home, "rel/p")
          yield* Effect.promise(async () => {
            await fs.mkdir(plugin, { recursive: true })
            await Bun.write(path.join(home, "index.js"), "export default { id: 'home-probe', setup() {} }\n")
            await Bun.write(path.join(plugin, "index.js"), "export default { id: 'probe', setup() {} }\n")
          })
          const operations = yield* load(tmp.path, home, [{ package: "~/rel/p" }, { package: "~" }, { package: "~other/p" }])
          expect(operations).toEqual([
            expect.objectContaining({ type: "add", target: plugin }),
            expect.objectContaining({ type: "add", target: home }),
            expect.objectContaining({ type: "add", target: "~other/p" }),
          ])
        }),
      ),
    ),
  )

  it.live("expands Windows backslash home paths only for Windows homes", () =>
    Effect.acquireDisposable(Effect.promise(() => tmpdir())).pipe(
      Effect.flatMap((tmp) =>
        Effect.gen(function* () {
          const win = yield* load(tmp.path, "C:\\Users\\giggacode-nonexistent", [
            { package: "~\\rel\\p" },
            { package: "~/rel/p" },
            { package: "~" },
            { package: "~other\\p" },
          ])
          expect(win).toEqual([
            expect.objectContaining({ type: "add", target: "C:\\Users\\giggacode-nonexistent\\rel\\p" }),
            expect.objectContaining({ type: "add", target: "C:\\Users\\giggacode-nonexistent\\rel\\p" }),
            expect.objectContaining({ type: "add", target: "C:\\Users\\giggacode-nonexistent" }),
            expect.objectContaining({ type: "add", target: "~other\\p" }),
          ])

          const posix = yield* load(tmp.path, "/home/giggacode-nonexistent", [{ package: "~\\rel\\p" }])
          expect(posix).toEqual([expect.objectContaining({ type: "add", target: "~\\rel\\p" })])
        }),
      ),
    ),
  )
})
