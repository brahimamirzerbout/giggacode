import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { Database } from "@giggacode/core/database/database"
import { AppNodeBuilder } from "@giggacode/core/effect/app-node-builder"
import { LayerNode } from "@giggacode/util/effect/layer-node"
import { Bus } from "@giggacode/core/bus"
import { Location } from "@giggacode/core/location"
import { Project } from "@giggacode/core/project"
import { AbsolutePath } from "@giggacode/core/schema"
import { Session } from "@giggacode/core/session"
import { SessionProjector } from "@giggacode/core/session/projector"
import { SessionExecution } from "@giggacode/core/session/execution"
import { SessionStore } from "@giggacode/core/session/store"
import { testEffect } from "./lib/effect"
import { globalProjectNode } from "./lib/project"

const location = Location.Ref.make({ directory: AbsolutePath.make("/project") })
const awaited: Session.ID[] = []
const execution = Layer.mock(SessionExecution.Service, {
  awaitIdle: (sessionID) => Effect.sync(() => awaited.push(sessionID)),
})
const it = testEffect(
  AppNodeBuilder.build(
    LayerNode.group([Database.node, Bus.node, SessionProjector.node, SessionStore.node, Session.node]),
    [Project.node.replace(globalProjectNode), SessionExecution.node.replace(execution)],
  ),
)

describe("Session.wait", () => {
  it.effect("delegates to SessionExecution.awaitIdle", () =>
    Effect.gen(function* () {
      awaited.length = 0
      const sessions = yield* Session.Service
      const session = yield* sessions.create({ location })

      yield* sessions.wait(session.id)

      expect(awaited).toEqual([session.id])
    }),
  )
})
