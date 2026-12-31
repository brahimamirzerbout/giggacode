import fs from "fs/promises"
import path from "path"
import { expect } from "bun:test"
import { ChatCompletions } from "@giggacode/ai/apis"
import { TestAI, TestLLM } from "../../ai/test/lib/testing"
import { aiClient } from "@giggacode/core/effect/app-node-platform"
import { makeMemoryDriver } from "@giggacode/core/environment/index"
import { SessionRunnerModel } from "@giggacode/core/session/runner/model"
import { WorkspaceDriver } from "@giggacode/core/workspace/driver"
import { Plugin } from "@opencode/plugin/effect"
import { bytesToBase64 } from "@giggacode/util/base64"
import { makeDurableObjectStorage } from "../../core/test/fixture/durable-object-storage"
import { AbsolutePath, Identity, Location } from "../src/effect"
import { EffectSdk } from "../src/internal/effect"
import { OpenCodeWorkerd } from "../src/effect/workerd"
import { Deferred, Effect, Fiber, Latch, Layer, Option, Queue, Schedule, Stream } from "effect"
import { testEffect } from "../../core/test/lib/effect"
import { tmpdir } from "../../core/test/fixture/tmpdir"
import type { OpenCodeEvent } from "../src/effect"
import { languageModel } from "../../ai/test/lib/model"

const it = testEffect(Layer.empty)
type Sdk = typeof import("../src/effect")
type Fixture = { readonly directory: string; readonly sdk: Sdk }

const withEmbedded = <A, E, R>(prefix: string, f: (fixture: Fixture) => Effect.Effect<A, E, R>) =>
  Effect.acquireRelease(
    Effect.promise(() => tmpdir(prefix)),
    (directory) => Effect.promise(() => directory[Symbol.asyncDispose]()),
  ).pipe(
    Effect.flatMap((directory) =>
      Effect.promise(() => import("../src/effect")).pipe(
        Effect.flatMap((sdk) => f({ directory: directory.path, sdk })),
      ),
    ),
  )

const sessionID = (fixture: Fixture) => fixture.sdk.Session.ID.create()

const location = (fixture: Fixture) =>
  fixture.sdk.Location.Ref.make({ directory: fixture.sdk.AbsolutePath.make(fixture.directory) })

// The server doesn't wait for plugins, so an SDK caller waits until the plugin-provided entry it needs is loaded.
// Activation imports the plugins and their provider packages: well under 1s locally, past 3s on a loaded CI runner.
// It reads again after each event the host publishes, so it waits on activation's own updates rather than a poll.
const loaded = <A, E, R>(
  giggacode: { readonly events: { readonly subscribe: () => Stream.Stream<OpenCodeEvent, unknown> } },
  read: Effect.Effect<A, E, R>,
  ready: (value: A) => boolean,
) =>
  Effect.gen(function* () {
    const connected = yield* Latch.make(false)
    const published = yield* Queue.sliding<void>(1)
    yield* giggacode.events.subscribe().pipe(
      Stream.runForEach((event) =>
        event.type === "server.connected" ? connected.open : Queue.offer(published, undefined),
      ),
      Effect.orDie,
      Effect.forkScoped,
    )
    yield* connected.await
    while (true) {
      const value = yield* read
      if (ready(value)) return value
      yield* Queue.take(published)
    }
  }).pipe(Effect.scoped)
const pluginTest = <A, E>(name: string, body: Parameters<typeof it.live<A, E>>[1]) => it.live(name, body, 30_000)

for (const selection of ["explicit", "default"] as const) {
  pluginTest(`generate.text uses configured providers with ${selection} model selection`, () =>
    withEmbedded("giggacode-embedded-generate-", (fixture) =>
      Effect.gen(function* () {
        const llm = yield* TestLLM.Test.pipe(
          Effect.provide(TestLLM.layer({ fallback: TestLLM.text("ready", "answer") })),
        )
        const giggacode = yield* EffectSdk.create(
          {
            config: {
              directory: fixture.directory,
              project: false,
              content: JSON.stringify({
                model: "custom/fictional-chat",
                providers: {
                  custom: {
                    package: "aisdk:@ai-sdk/openai-compatible",
                    settings: { baseURL: "https://provider.example/v1" },
                    models: { "fictional-chat": {} },
                  },
                },
              }),
            },
            models: { fetch: false },
            fs: { filewatcher: false },
          },
          {
            overrides: [aiClient.replace(TestAI.layer(llm))],
          },
        )
        yield* loaded(giggacode, giggacode.model.list({ location: location(fixture) }), (models) =>
          models.data.some((model) => model.providerID === "custom" && model.id === "fictional-chat"),
        )

        const result = yield* giggacode.experimental.generate.text({
          prompt: "Say ready",
          ...(selection === "explicit"
            ? {
                model: fixture.sdk.Model.Ref.make({
                  providerID: fixture.sdk.Provider.ID.make("custom"),
                  id: fixture.sdk.Model.ID.make("fictional-chat"),
                }),
              }
            : {}),
        })

        expect(result.text).toBe("ready")
        const requests = yield* llm.requests()
        expect(requests).toHaveLength(1)
        expect(requests[0]?.model).toMatchObject({ provider: "custom", id: "fictional-chat" })
      }),
    ),
  )
}

pluginTest("seeds host plugins from CreateOptions and loads delayed model plugins without self-deadlock", () =>
  withEmbedded("giggacode-embedded-seeded-plugin-", (fixture) =>
    Effect.gen(function* () {
      const llm = yield* TestLLM.Test.pipe(Effect.provide(TestLLM.layer({ fallback: TestLLM.text("ready", "answer") })))
      const listedDuringSetup: number[] = []
      // The plugin's setup stays pending until the SDK has answered a model read, so that read can't wait on it.
      const answered = yield* Deferred.make<void>()
      const plugin = Plugin.define({
        id: "seeded-models",
        effect: (ctx) =>
          Effect.gen(function* () {
            yield* Deferred.await(answered)
            const before = yield* ctx.model.list()
            listedDuringSetup.push(before.data.length)
            yield* ctx.provider.transform((providers) => {
              providers.update(fixture.sdk.Provider.ID.make("seeded"), (provider) => {
                provider.name = "Seeded Provider"
                provider.activation = "enabled"
                provider.package = "@giggacode/ai/providers/openai-compatible"
                provider.settings = { baseURL: "https://provider.example/v1", apiKey: "secret" }
              })
              providers.models.update(
                fixture.sdk.Provider.ID.make("seeded"),
                fixture.sdk.Model.ID.make("fictional-chat"),
                (model) => {
                  model.name = "Seeded Fictional Chat"
                },
              )
            })
          }).pipe(Effect.orDie),
      })
      const giggacode = yield* EffectSdk.create(
        {
          config: {
            directory: fixture.directory,
            project: false,
            content: JSON.stringify({ model: "seeded/fictional-chat" }),
          },
          models: { fetch: false },
          fs: { filewatcher: false },
          plugins: [plugin],
        },
        {
          overrides: [aiClient.replace(TestAI.layer(llm))],
        },
      )

      const defaultModel = yield* loaded(
        giggacode,
        giggacode.model
          .default({ location: location(fixture) })
          .pipe(Effect.tap(() => Deferred.succeed(answered, undefined))),
        (model) => model.data?.providerID === "seeded",
      )
      const generated = yield* giggacode.experimental.generate.text({ prompt: "Say ready" })

      expect(listedDuringSetup.length).toBeGreaterThan(0)
      expect(defaultModel.data).toMatchObject({
        providerID: "seeded",
        id: "fictional-chat",
        name: "Seeded Fictional Chat",
      })
      expect(generated.text).toBe("ready")
    }),
  ),
)

pluginTest("OpenCodeWorkerd seeds plugins before cold model resolution", () =>
  withEmbedded("giggacode-workerd-seeded-plugin-", (fixture) =>
    Effect.gen(function* () {
      const answered = yield* Deferred.make<void>()
      const giggacode = yield* OpenCodeWorkerd.create({
        storage: makeDurableObjectStorage(),
        models: { fetch: false },
        config: { model: "workerd-seeded/fictional-chat" },
        plugins: [
          Plugin.define({
            id: "workerd-seeded-models",
            effect: (ctx) =>
              Effect.gen(function* () {
                yield* Deferred.await(answered)
                yield* ctx.model.list()
                yield* ctx.provider.transform((providers) => {
                  providers.update(fixture.sdk.Provider.ID.make("workerd-seeded"), (provider) => {
                    provider.name = "Workerd Seeded"
                    provider.activation = "enabled"
                    provider.package = "@giggacode/ai/providers/openai-compatible"
                    provider.settings = { baseURL: "https://provider.example/v1", apiKey: "secret" }
                  })
                  providers.models.update(
                    fixture.sdk.Provider.ID.make("workerd-seeded"),
                    fixture.sdk.Model.ID.make("fictional-chat"),
                    () => {},
                  )
                })
              }).pipe(Effect.orDie),
          }),
        ],
      })

      const selected = yield* loaded(
        giggacode,
        giggacode.model
          .default({
            location: fixture.sdk.Location.Ref.make({ directory: fixture.sdk.AbsolutePath.make("/workspace") }),
          })
          .pipe(Effect.tap(() => Deferred.succeed(answered, undefined))),
        (model) => model.data?.providerID === "workerd-seeded",
      )
      expect(selected.data).toMatchObject({
        providerID: "workerd-seeded",
        id: "fictional-chat",
      })
    }),
  ),
)

it.live(
  "embedded client uses the real router and handlers",
  () =>
    withEmbedded("giggacode-embedded-", (fixture) =>
      Effect.gen(function* () {
        const giggacode = yield* fixture.sdk.GiggaCode.create({ events: { persist: true } })
        const id = sessionID(fixture)
        const model = fixture.sdk.Model.Ref.make({
          id: fixture.sdk.Model.ID.make("embedded"),
          providerID: fixture.sdk.Provider.ID.make("test"),
        })

        const created = yield* giggacode.sessions.create({
          id,
          agent: fixture.sdk.Agent.ID.make("build"),
          location: location(fixture),
        })
        yield* giggacode.sessions.switchModel({ sessionID: id, model })
        const selected = yield* giggacode.sessions.get({ sessionID: id })
        const page = yield* giggacode.sessions.list({ directory: fixture.sdk.AbsolutePath.make(fixture.directory) })
        const active = yield* giggacode.sessions.active()
        const admitted = yield* giggacode.sessions.prompt({
          sessionID: id,
          text: "Do not run",
          resume: false,
        })
        const context = yield* giggacode.sessions.context({ sessionID: id })
        const pendingAfterAdmit = yield* giggacode.sessions.inbox.list({ sessionID: id })
        yield* giggacode.experimental.session.instructions.entry.put({
          sessionID: id,
          key: "deploy-target",
          value: "production",
        })
        yield* giggacode.experimental.session.instructions.entry.put({
          sessionID: id,
          key: "flags",
          value: { beta: true },
        })
        const contextEntries = yield* giggacode.experimental.session.instructions.entry.list({ sessionID: id })
        yield* giggacode.experimental.session.instructions.entry.remove({ sessionID: id, key: "flags" })
        const remainingContextEntries = yield* giggacode.experimental.session.instructions.entry.list({ sessionID: id })
        const wake = yield* giggacode.sessions.prompt({
          sessionID: id,
          text: "Promote this input",
        })
        const prompted = yield* giggacode.experimental.session.log({ sessionID: id, follow: true }).pipe(
          Stream.filter((event) => event.type === "session.inbox.delivered" && event.data.inboxID === wake.id),
          Stream.runHead,
          Effect.timeout("10 seconds"),
          Effect.map(Option.getOrThrow),
        )
        const wakeContext = yield* giggacode.sessions.context({ sessionID: id })
        const pendingAfterPromote = yield* giggacode.sessions.inbox.list({ sessionID: id })
        const event = yield* giggacode.experimental.session.log({ sessionID: id }).pipe(
          Stream.filter((item) => item.type === "session.model.selected"),
          Stream.take(1),
          Stream.runHead,
          Effect.map(Option.getOrUndefined),
        )
        const modelMessage = Option.fromNullishOr(context.find((message) => message.type === "model-switched")).pipe(
          Option.getOrThrow,
        )
        const message = yield* giggacode.sessions.message.get({ sessionID: id, messageID: modelMessage.id })
        yield* giggacode.sessions.interrupt({ sessionID: id })
        const other = yield* giggacode.sessions.create({ location: location(fixture) })
        const missingSessionID = fixture.sdk.Session.ID.create()
        const missing = yield* Effect.all(
          [
            giggacode.experimental.session.log({ sessionID: missingSessionID }).pipe(Stream.runHead, Effect.flip),
            giggacode.sessions.interrupt({ sessionID: missingSessionID }).pipe(Effect.flip),
            giggacode.sessions.message
              .get({ sessionID: missingSessionID, messageID: modelMessage.id })
              .pipe(Effect.flip),
            giggacode.experimental.session.instructions.entry.list({ sessionID: missingSessionID }).pipe(Effect.flip),
            giggacode.sessions.inbox.list({ sessionID: missingSessionID }).pipe(Effect.flip),
          ],
          { concurrency: "unbounded" },
        )
        const missingMessage = yield* Effect.flip(
          giggacode.sessions.message.get({
            sessionID: other.id,
            messageID: modelMessage.id,
          }),
        )

        expect(created.id).toBe(id)
        expect(selected.model?.id).toBe(model.id)
        expect(selected.model?.providerID).toBe(model.providerID)
        expect(page.data.some((session) => session.id === id)).toBe(true)
        expect(active).toEqual({})
        expect(admitted.sessionID).toBe(id)
        expect(pendingAfterAdmit).toContainEqual(
          expect.objectContaining({ id: admitted.id, type: "user", delivery: "steer" }),
        )
        expect(prompted.type).toBe("session.inbox.delivered")
        expect(pendingAfterPromote.map((item) => item.id)).not.toContainAnyValues([admitted.id, wake.id])
        expect(wakeContext).toContainEqual(expect.objectContaining({ id: wake.id, type: "user" }))
        expect(contextEntries).toEqual([
          { key: "deploy-target", value: "production" },
          { key: "flags", value: { beta: true } },
        ])
        expect(remainingContextEntries).toEqual([{ key: "deploy-target", value: "production" }])
        expect(context.some((message) => message.type === "model-switched")).toBe(true)
        expect(event).toMatchObject({ type: "session.model.selected", durable: { seq: 1 } })
        expect(message).toEqual(modelMessage)
        expect(missing.map((error) => error._tag)).toEqual([
          "SessionNotFoundError",
          "SessionNotFoundError",
          "SessionNotFoundError",
          "SessionNotFoundError",
          "SessionNotFoundError",
        ])
        expect(missingMessage._tag).toBe("MessageNotFoundError")
      }),
    ),
  10_000,
)

pluginTest("embedded client exposes plugin-backed web search", () =>
  withEmbedded("giggacode-embedded-websearch-", (fixture) =>
    Effect.gen(function* () {
      const giggacode = yield* fixture.sdk.GiggaCode.create()
      const providerID = fixture.sdk.WebSearch.ID.make("embedded-websearch")
      yield* giggacode.plugin({
        id: `embedded-websearch-${crypto.randomUUID()}`,
        effect: (ctx) =>
          ctx.websearch.transform((editor) => {
            editor.add({
              id: providerID,
              name: "Embedded web search",
              execute: (input) =>
                Effect.succeed([{ url: "https://example.com", content: `Found ${input.query}`, time: {} }]),
            })
          }),
      })
      yield* loaded(giggacode, giggacode.websearch.providers({ location: location(fixture) }), (providers) =>
        providers.data.some((provider) => provider.id === providerID),
      )

      const result = yield* giggacode.websearch.query({
        query: "giggacode",
        providerID,
        location: location(fixture),
      })

      expect(result.data).toEqual({
        providerID,
        results: [{ url: "https://example.com", content: "Found giggacode", time: {} }],
      })
    }),
  ),
)

it.live(
  "Location-owned runner events reach the ready global client",
  () =>
    withEmbedded("giggacode-embedded-events-", (fixture) =>
      Effect.gen(function* () {
        const giggacode = yield* fixture.sdk.GiggaCode.create()
        const id = sessionID(fixture)
        const connected = yield* Latch.make(false)
        const prompted = yield* Deferred.make<Extract<OpenCodeEvent, { type: "session.inbox.delivered" }>>()

        yield* giggacode.events.subscribe().pipe(
          Stream.runForEach((event) =>
            event.type === "server.connected"
              ? connected.open
              : event.type === "session.inbox.delivered" && event.data.sessionID === id
                ? Deferred.succeed(prompted, event).pipe(Effect.asVoid)
                : Effect.void,
          ),
          Effect.forkScoped,
        )
        yield* connected.await
        yield* giggacode.sessions.create({ id, location: location(fixture) })
        yield* giggacode.sessions.prompt({
          sessionID: id,
          text: "Observe this input",
        })

        const event = yield* Deferred.await(prompted).pipe(Effect.timeout("4 seconds"))
        expect(event.durable).toEqual(expect.objectContaining({ aggregateID: id, seq: expect.any(Number) }))
      }),
    ),
  10_000,
)

it.live(
  "independent embedded hosts do not share live notifications",
  () =>
    withEmbedded("giggacode-embedded-hosts-", (fixture) =>
      Effect.gen(function* () {
        const first = yield* fixture.sdk.GiggaCode.create()
        const second = yield* fixture.sdk.GiggaCode.create()
        const id = sessionID(fixture)
        const firstReady = yield* Latch.make(false)
        const secondReady = yield* Latch.make(false)
        const firstEvent = yield* Latch.make(false)
        const secondEvent = yield* Latch.make(false)
        const observe = (ready: Latch.Latch, event: Latch.Latch) =>
          Stream.runForEach((notification: OpenCodeEvent) =>
            notification.type === "server.connected"
              ? ready.open
              : notification.type === "session.agent.selected" && notification.data.sessionID === id
                ? event.open
                : Effect.void,
          )

        yield* first.events.subscribe().pipe(observe(firstReady, firstEvent), Effect.forkScoped)
        yield* second.events.subscribe().pipe(observe(secondReady, secondEvent), Effect.forkScoped)
        yield* Effect.all([firstReady.await, secondReady.await], { discard: true })
        yield* first.sessions.create({ id, location: location(fixture) })
        yield* first.sessions.switchAgent({ sessionID: id, agent: fixture.sdk.Agent.ID.make("plan") })

        yield* firstEvent.await.pipe(Effect.timeout("2 seconds"))
        expect(Option.isNone(yield* secondEvent.await.pipe(Effect.timeoutOption("100 millis")))).toBe(true)
      }),
    ),
  10_000,
)

it.live("embedded client is available as a Layer service", () =>
  withEmbedded("giggacode-embedded-layer-", (fixture) => {
    const id = sessionID(fixture)
    return Effect.gen(function* () {
      const giggacode = yield* fixture.sdk.GiggaCode.Service
      const created = yield* giggacode.sessions.create({ id, location: location(fixture) })
      expect(created.id).toBe(id)
    }).pipe(Effect.provide(fixture.sdk.GiggaCode.layer()))
  }),
)

it.live("configures workspace providers through the SDK facade", () =>
  withEmbedded("giggacode-embedded-workspace-", (fixture) =>
    Effect.gen(function* () {
      const calls: Array<{ readonly operation: string; readonly workspaceID: string }> = []
      const driver = WorkspaceDriver.make({
        create: ({ workspaceID }) => {
          calls.push({ operation: "create", workspaceID })
          return Effect.succeed({ binding: { externalID: workspaceID } })
        },
        connect: ({ workspaceID }) => {
          calls.push({ operation: "connect", workspaceID })
          return Effect.succeed(makeMemoryDriver())
        },
        suspendForIdle: () => Effect.void,
        destroy: ({ workspaceID }) => {
          calls.push({ operation: "destroy", workspaceID })
          return Effect.void
        },
      })
      const giggacode = yield* fixture.sdk.GiggaCode.create({ workspaceProviders: { fake: driver } })
      const requestedID = fixture.sdk.Workspace.ID.create()
      const workspaceID = yield* giggacode.workspace.create({ id: requestedID, provider: "fake" })

      expect(workspaceID).toBe(requestedID)
      expect(yield* giggacode.workspace.create({ id: requestedID, provider: "fake" })).toBe(requestedID)
      expect(calls).toEqual([])

      const workspace = yield* giggacode.workspace.provision({ workspaceID })

      expect(workspace.provider).toBe("fake")
      expect(workspace.binding).toEqual({ externalID: workspace.id })
      expect(calls).toEqual([{ operation: "create", workspaceID: workspace.id }])

      const workspaceLocation = fixture.sdk.Location.Ref.make({
        directory: fixture.sdk.AbsolutePath.make("/"),
        workspaceID: workspace.id,
      })
      const session = yield* giggacode.sessions.create({ location: workspaceLocation })
      expect(session.location.workspaceID).toBe(workspace.id)

      expect(yield* giggacode.workspace.destroy({ workspaceID: workspace.id })).toEqual({ destroyed: true })
      expect(calls.map((call) => call.operation)).toEqual(["create", "destroy"])
      expect(yield* giggacode.workspace.destroy({ workspaceID: workspace.id })).toEqual({ destroyed: false })
      expect(calls.map((call) => call.operation)).toEqual(["create", "destroy"])
    }),
  ),
)

const workspaceModelScenario = (fixture: Fixture, policy: "eager" | "lazy") =>
  Effect.gen(function* () {
    const calls: string[] = []
    const createStarted = yield* Deferred.make<void>()
    const createRelease = yield* Deferred.make<void>()
    const modelStarted = yield* Deferred.make<void>()
    yield* Effect.addFinalizer(() => Deferred.succeed(createRelease, undefined).pipe(Effect.asVoid))
    const model = languageModel({
      id: "workspace-test",
      provider: "test",
      api: ChatCompletions.with({ baseURL: "https://api.openai.com/v1", metadataKey: "openai" }),
    })
    const client = TestLLM.layer({
      fallback: TestLLM.text("ready", "answer"),
      transformRequest: (request) => {
        Deferred.doneUnsafe(modelStarted, Effect.void)
        return request
      },
    })
    const models = Layer.mock(SessionRunnerModel.Service, {
      select: (session) => Effect.fail(new SessionRunnerModel.ModelNotSelectedError({ sessionID: session.id })),
      resolve: () =>
        Effect.succeed(
          SessionRunnerModel.resolved(model, {
            capabilities: { tools: true, input: ["text"], output: ["text"] },
            cost: [],
            limit: { context: 100_000, output: 1_000 },
          }),
        ),
    })
    const driver = WorkspaceDriver.make({
      create: ({ workspaceID }) => {
        calls.push("create")
        return Deferred.succeed(createStarted, undefined).pipe(
          Effect.andThen(Deferred.await(createRelease)),
          Effect.as({ binding: { workspaceID } }),
        )
      },
      connect: () => {
        calls.push("connect")
        return Effect.succeed(makeMemoryDriver())
      },
      suspendForIdle: () => Effect.void,
      destroy: () => Effect.void,
    })
    const configDirectory = path.join(fixture.directory, "config")
    yield* Effect.promise(() => fs.mkdir(configDirectory))
    const giggacode = yield* EffectSdk.create(
      {
        config: { directory: configDirectory, project: false, content: "{}" },
        workspaceProviders: { fake: driver },
      },
      {
        overrides: [aiClient.replace(client), SessionRunnerModel.node.replace(models)],
      },
    )
    const workspaceID = yield* giggacode.workspace.create({ provider: "fake" })
    const provisioning =
      policy === "eager"
        ? yield* giggacode.workspace.provision({ workspaceID }).pipe(Effect.forkScoped({ startImmediately: true }))
        : undefined
    if (provisioning) {
      yield* Deferred.await(createStarted).pipe(
        Effect.timeoutOrElse({ duration: "4 seconds", orElse: () => Effect.die("provider create did not start") }),
      )
    }

    const session = yield* giggacode.sessions.create({
      location: fixture.sdk.Location.Ref.make({
        directory: fixture.sdk.AbsolutePath.make(fixture.directory),
        workspaceID,
      }),
    })
    yield* giggacode.sessions.prompt({ sessionID: session.id, text: "Answer without using tools" })
    yield* Deferred.await(modelStarted).pipe(
      Effect.timeoutOrElse({ duration: "8 seconds", orElse: () => Effect.die("model stream did not start") }),
    )

    if (!provisioning) {
      expect(calls).toEqual([])
      return
    }
    expect(provisioning.pollUnsafe()).toBeUndefined()
    expect(calls).toEqual(["create"])
    yield* Deferred.succeed(createRelease, undefined)
    expect((yield* Fiber.join(provisioning)).binding).toEqual({ workspaceID })
    expect(calls).toEqual(["create"])
  })

it.live(
  "starts model execution while eager workspace provisioning is blocked",
  () => withEmbedded("giggacode-embedded-workspace-eager-", (fixture) => workspaceModelScenario(fixture, "eager")),
  15_000,
)

it.live(
  "starts model execution without provisioning a lazy workspace",
  () => withEmbedded("giggacode-embedded-workspace-lazy-", (fixture) => workspaceModelScenario(fixture, "lazy")),
  15_000,
)

it.live(
  "blocks the model-selected first tool on lazy provisioning",
  () =>
    withEmbedded("giggacode-embedded-workspace-tool-", (fixture) =>
      Effect.gen(function* () {
        const calls: string[] = []
        const createStarted = yield* Deferred.make<void>()
        const createRelease = yield* Deferred.make<void>()
        yield* Effect.addFinalizer(() => Deferred.succeed(createRelease, undefined).pipe(Effect.asVoid))
        const model = languageModel({
          id: "workspace-tool-test",
          provider: "test",
          api: ChatCompletions.with({ baseURL: "https://api.openai.com/v1", metadataKey: "openai" }),
        })
        // The first tool-advertising request selects the shell tool; everything else
        // (including title generation, which carries no tools) answers with text.
        let toolIssued = false
        const llm = yield* TestLLM.Test.pipe(Effect.provide(TestLLM.layer()))
        yield* llm.serve((request) => {
          const wantsTool = !toolIssued && request.tools.some((tool) => tool.name === "shell")
          if (!wantsTool) return TestLLM.text("done", "answer")
          toolIssued = true
          return TestLLM.toolCall("call-shell", "shell", { command: "echo hi" })
        })
        const models = Layer.mock(SessionRunnerModel.Service, {
          select: (session) => Effect.fail(new SessionRunnerModel.ModelNotSelectedError({ sessionID: session.id })),
          resolve: () =>
            Effect.succeed(
              SessionRunnerModel.resolved(model, {
                capabilities: { tools: true, input: ["text"], output: ["text"] },
                cost: [],
                limit: { context: 100_000, output: 1_000 },
              }),
            ),
        })
        const driver = WorkspaceDriver.make({
          create: ({ workspaceID }) => {
            calls.push("create")
            return Deferred.succeed(createStarted, undefined).pipe(
              Effect.andThen(Deferred.await(createRelease)),
              Effect.as({ binding: { workspaceID } }),
            )
          },
          connect: () => {
            calls.push("connect")
            return Effect.succeed(makeMemoryDriver())
          },
          suspendForIdle: () => Effect.void,
          destroy: () => Effect.void,
        })
        const configDirectory = path.join(fixture.directory, "config")
        yield* Effect.promise(() => fs.mkdir(configDirectory))
        const giggacode = yield* EffectSdk.create(
          {
            config: { directory: configDirectory, project: false, content: "{}" },
            workspaceProviders: { fake: driver },
          },
          {
            overrides: [aiClient.replace(TestAI.layer(llm)), SessionRunnerModel.node.replace(models)],
          },
        )
        const workspaceID = yield* giggacode.workspace.create({ provider: "fake" })
        const session = yield* giggacode.sessions.create({
          location: fixture.sdk.Location.Ref.make({
            directory: fixture.sdk.AbsolutePath.make(fixture.directory),
            workspaceID,
          }),
        })
        expect(calls).toEqual([])

        yield* giggacode.sessions.prompt({ sessionID: session.id, text: "Run echo" })
        // The model-selected shell tool is the first execution-plane demand: it alone
        // starts provisioning and blocks inside the tool call until the provider is ready.
        yield* Deferred.await(createStarted).pipe(
          Effect.timeoutOrElse({ duration: "8 seconds", orElse: () => Effect.die("first tool did not provision") }),
        )
        expect(calls).toEqual(["create"])

        yield* Deferred.succeed(createRelease, undefined)
        yield* giggacode.experimental.session.wait({ sessionID: session.id })
        // Provisioning settled, the workspace connected, and the turn completed. The
        // memory driver rejects the actual spawn, which surfaces to the model as an
        // ordinary tool error before the final text response.
        expect(calls).toEqual(["create", "connect"])
        expect(toolIssued).toBe(true)
      }),
    ),
  15_000,
)

it.live("preserves unknown workspace provider errors", () =>
  withEmbedded("giggacode-embedded-workspace-provider-", (fixture) =>
    Effect.gen(function* () {
      const giggacode = yield* fixture.sdk.GiggaCode.create()
      const error = yield* giggacode.workspace.create({ provider: "missing" }).pipe(Effect.flip)
      expect(error).toEqual(new WorkspaceDriver.ProviderNotFound({ provider: "missing" }))
    }),
  ),
)

it.live("OpenCodeWorkerd exposes alarm(), workspace.attach, and KV-backed Identity for WorkspaceDriver", () =>
  Effect.gen(function* () {
    const storage = makeDurableObjectStorage()
    const memory = makeMemoryDriver()
    const seenKeys: Uint8Array[] = []
    const suspended: string[] = []
    const recordKey = Effect.gen(function* () {
      const identity = yield* Identity.Service
      seenKeys.push(yield* identity.publicKey().pipe(Effect.orDie))
    })
    const driver = WorkspaceDriver.make({
      create: (input) => Effect.as(recordKey, { binding: { workspaceID: input.workspaceID } }),
      connect: () => Effect.as(recordKey, memory),
      suspendForIdle: (input) => Effect.sync(() => void suspended.push(input.workspaceID)),
      destroy: () => Effect.void,
    })

    const giggacode = yield* OpenCodeWorkerd.create({
      storage,
      models: { fetch: false },
      workspaceProviders: { sandbox: driver },
    })

    // Provisioning calls driver.create() with the DO's persistent 32-byte KV Identity key.
    const createdID = yield* giggacode.workspace.create({ provider: "sandbox" })
    yield* giggacode.workspace.provision({ workspaceID: createdID })
    expect(seenKeys).toHaveLength(1)
    expect(seenKeys[0]?.length).toBe(32)

    // Attach registers an already-provisioned binding without calling driver.create().
    const attachedID = yield* giggacode.workspace.attach({
      provider: "sandbox",
      binding: { url: "wss://sandbox.example/ws" },
    })
    expect(seenKeys).toHaveLength(1)

    const session = yield* giggacode.sessions.create({
      location: Location.Ref.make({ directory: AbsolutePath.make("/workspace"), workspaceID: attachedID }),
    })
    expect(session.location.workspaceID).toBe(attachedID)

    // alarm() and workspace.suspendIdle() run cleanly when no workspaces are past idleThreshold.
    yield* giggacode.alarm
    expect(yield* giggacode.workspace.suspendIdle()).toEqual([])
    expect(suspended).toEqual([])

    // Promise OpenCodeWorkerd also exposes alarm(): Promise<void> and Symbol.asyncDispose.
    yield* Effect.promise(async () => {
      const { OpenCodeWorkerd } = await import("../src/workerd")
      await using sdk = await OpenCodeWorkerd.create({ storage: makeDurableObjectStorage(), models: { fetch: false } })
      await sdk.alarm()
    })
  }),
)

it.live(
  "OpenCodeWorkerd wires options.image for prompt attachment normalization in Effect and Promise entrypoints",
  () =>
    Effect.gen(function* () {
      const inputBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
      const resizedBytes = new Uint8Array([255, 216, 255, 224])
      const dataUri = `data:image/png;base64,${bytesToBase64(inputBytes)}`

      const effectSeen: OpenCodeWorkerd.ImageResizerInput[] = []
      const effectSdk = yield* OpenCodeWorkerd.create({
        storage: makeDurableObjectStorage(),
        models: { fetch: false },
        config: { media: { image: { max_width: 1_024 } } },
        image: async (input) => {
          effectSeen.push(input)
          return { bytes: resizedBytes, mime: "image/jpeg" }
        },
      })
      const effectSession = yield* effectSdk.sessions.create({
        location: Location.Ref.make({ directory: AbsolutePath.make("/workspace") }),
      })
      const effectAdmitted = yield* effectSdk.sessions.prompt({
        sessionID: effectSession.id,
        text: "Check this image",
        files: [{ uri: dataUri, name: "photo.png" }],
        resume: false,
      })

      expect(effectSeen).toHaveLength(1)
      expect(effectSeen[0]?.bytes).toEqual(inputBytes)
      expect(effectSeen[0]?.mime).toBe("image/png")
      expect(effectSeen[0]?.limits.maxWidth).toBe(1_024)
      expect(effectAdmitted.type).toBe("user")
      expect(effectAdmitted.payload.files?.[0]).toMatchObject({
        mime: "image/jpeg",
        data: bytesToBase64(resizedBytes),
      })

      yield* Effect.promise(async () => {
        const { OpenCodeWorkerd } = await import("../src/workerd")
        const promiseSeen: OpenCodeWorkerd.ImageResizerInput[] = []
        await using sdk = await OpenCodeWorkerd.create({
          storage: makeDurableObjectStorage(),
          models: { fetch: false },
          config: { media: { image: { max_height: 768 } } },
          image: (input) => {
            promiseSeen.push(input)
            return { bytes: resizedBytes, mime: "image/webp" }
          },
        })
        const session = await sdk.sessions.create({ location: { directory: "/workspace" } })
        const admitted = await sdk.sessions.prompt({
          sessionID: session.id,
          text: "Check this image too",
          files: [{ uri: dataUri, name: "photo.png" }],
          resume: false,
        })

        expect(promiseSeen).toHaveLength(1)
        expect(promiseSeen[0]?.bytes).toEqual(inputBytes)
        expect(promiseSeen[0]?.mime).toBe("image/png")
        expect(promiseSeen[0]?.limits.maxHeight).toBe(768)
        expect(admitted.type).toBe("user")
        expect(admitted.payload.files?.[0]).toMatchObject({
          mime: "image/webp",
          data: bytesToBase64(resizedBytes),
        })
      })
    }),
)

// Only a positive relative delay is required; the host's loop wakes at the due time.
pluginTest("embedded host runs scheduled automations", () =>
  withEmbedded("giggacode-embedded-automation-", (fixture) =>
    Effect.gen(function* () {
      const giggacode = yield* fixture.sdk.GiggaCode.create()
      const session = yield* giggacode.sessions.create({ location: location(fixture) })
      const created = yield* giggacode.experimental.automation.create({
        sessionID: session.id,
        name: "embedded-once",
        trigger: { type: "at", at: "in 150 millis" },
        action: { type: "code", code: "return { state: { ran: true } }" },
      })
      // The host publishes no event when a run finishes, and the trigger runs on the product's real clock, so this
      // one still polls. Follow-up: https://github.com/anomalyco/giggacode/issues/69464
      const completed = yield* giggacode.experimental.automation.get({ automationID: created.id }).pipe(
        Effect.repeat({
          until: (info) => info.runCount > 0 && info.status === "done",
          schedule: Schedule.spaced("10 millis"),
        }),
        Effect.timeoutOrElse({
          duration: "20 seconds",
          orElse: () => Effect.die(new Error("embedded automation run never finished")),
        }),
      )

      expect(completed.runCount).toBe(1)
      expect(completed.lastOutcome).toBe("fired")
      expect(completed.state).toEqual({ ran: true })
    }),
  ),
)
