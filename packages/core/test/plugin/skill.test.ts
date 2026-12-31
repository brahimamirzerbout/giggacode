import { describe, expect } from "bun:test"
import { AppNodeBuilder } from "@giggacode/core/effect/app-node-builder"
import { CodeModeApi } from "@giggacode/core/codemode/api"
import { Config } from "@giggacode/core/config"
import { Environment } from "@giggacode/core/environment/index"
import { Workspace } from "@giggacode/core/workspace"
import { Document, Info } from "@giggacode/schema/config"
import { Effect, Layer, Stream } from "effect"
import { SkillPlugin } from "@giggacode/core/plugin/skill"
import { Skill } from "@giggacode/core/skill"
import { Flag } from "@giggacode/core/flag"
import { testEffect } from "../lib/effect"
import { host } from "./host"

const it = testEffect(AppNodeBuilder.build(Skill.node))
/** The tool and skill plugins read the environment to decide what only the server's host may offer. */
const localEnvironment = Layer.succeed(
  Environment.Service,
  Environment.make(Environment.localID, Environment.makeMemoryDriver(), { local: true }),
)
const sandboxEnvironment = Layer.succeed(
  Environment.Service,
  Environment.workspace(Workspace.ID.make("wrk_skill"), Environment.makeMemoryDriver()),
)
const liveApi = Layer.succeed(CodeModeApi.Service, { fetch: () => Effect.succeed(new Response("ok")) })
const config = (plugins: Info["plugins"] = []) =>
  Layer.succeed(
    Config.Service,
    Config.Service.of({
      entries: () => Effect.succeed([new Document({ type: "document", info: new Info({ plugins }) })]),
      changes: () => Stream.never,
    }),
  )

describe("SkillPlugin.Plugin", () => {
  it.effect("registers built-in skills", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(
        host({
          app: { name: "test", version: "1.2.3", channel: "beta" },
          skill: {
            list: () => Effect.die("unused skill.list"),
            transform: skill.transform,
            reload: skill.reload,
          },
        }),
      ).pipe(
        Effect.provide(config()),
        Effect.provide(Flag.testLayer()),
        Effect.provide(localEnvironment),
        Effect.provide(liveApi),
      )
      const skills = yield* skill.list()
      const report = skills.find((item) => item.id === "report")

      expect(skills).toContainEqual(
        expect.objectContaining({
          id: "giggacode",
          name: "GiggaCode",
          path: "skill://giggacode/SKILL.md",
          description: expect.stringContaining("any question about GiggaCode itself"),
        }),
      )
      expect(skills).toContainEqual(
        expect.objectContaining({
          id: "report",
          name: "Report",
          path: "skill://report/SKILL.md",
          description: expect.stringContaining("giggacode issue"),
        }),
      )
      expect(report?.content).toContain("- giggacode version: 1.2.3")
      expect(report?.content).toContain("- install/channel: beta")
    }),
  )

  it.effect("reports canonical configured plugin sources with existing labels and ordering", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(
        host({
          skill: {
            list: () => Effect.die("unused skill.list"),
            transform: skill.transform,
            reload: skill.reload,
          },
        }),
      )
      const report = (yield* skill.list()).find((item) => item.id === "report")
      expect(report?.content).toContain("- Active plugins: -disabled, local.ts, package-plugin, package-plugin")
    }).pipe(
      Effect.provide(
        config(["package-plugin", "-disabled", "local.ts", { package: "package-plugin", options: { enabled: true } }]),
      ),
      Effect.provide(Flag.testLayer()),
      Effect.provide(localEnvironment),
      Effect.provide(liveApi),
    ),
  )

  it.effect("leaves giggacode:// fetch out of the giggacode skill in a confined workspace environment", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(
        host({
          skill: { list: () => Effect.die("unused skill.list"), transform: skill.transform, reload: skill.reload },
        }),
      ).pipe(
        Effect.provide(config()),
        Effect.provide(Flag.testLayer([], { app: { channel: "local" } })),
        Effect.provide(sandboxEnvironment),
        Effect.provide(liveApi),
      )
      const giggacode = (yield* skill.list()).find((item) => item.id === "giggacode")
      expect(giggacode?.content).toBe(SkillPlugin.OpencodeContent)
      expect(giggacode?.content).not.toContain("giggacode://")
    }),
  )

  it.effect("advertises giggacode:// fetch in the giggacode skill on the server's own environment", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(
        host({
          skill: { list: () => Effect.die("unused skill.list"), transform: skill.transform, reload: skill.reload },
        }),
      ).pipe(
        Effect.provide(config()),
        Effect.provide(Flag.testLayer([], { app: { channel: "local" } })),
        Effect.provide(localEnvironment),
        Effect.provide(liveApi),
      )
      const giggacode = (yield* skill.list()).find((item) => item.id === "giggacode")
      expect(giggacode?.content).toContain("giggacode://")
    }),
  )
})
