import { Agent } from "@giggacode/core/agent"
import { App } from "@giggacode/core/app"
import { Artifact } from "@giggacode/core/artifact"
import { BlobStore } from "@giggacode/core/blob-store"
import { AISDK } from "@giggacode/core/aisdk"
import { Automation } from "@giggacode/core/automation"
import { Command } from "@giggacode/core/command"
import { Config } from "@giggacode/core/config"
import { Credential } from "@giggacode/core/credential"
import { Database } from "@giggacode/core/database/database"
import { aiHttpClient } from "@giggacode/core/effect/app-node-platform"
import { Environment } from "@giggacode/core/environment/index"
import { FileAccess } from "@giggacode/core/file-access"
import { Flag } from "@giggacode/core/flag"
import { LayerNodePlatform } from "@giggacode/util/effect/app-node-platform"
import { AppProcess } from "@giggacode/util/process"
import { LayerNode } from "@giggacode/util/effect/layer-node"
import { Bus } from "@giggacode/core/bus"
import { FileSystem } from "@giggacode/core/filesystem"
import { FSUtil } from "@giggacode/util/fs-util"
import { Global } from "@giggacode/util/global"
import { Form } from "@giggacode/core/form"
import { Generate } from "@giggacode/core/generate"
import { InstructionDiscovery } from "@giggacode/core/instruction-discovery"
import { Identity } from "@giggacode/core/identity"
import { Integration } from "@giggacode/core/integration"
import { Job } from "@giggacode/core/job"
import { KV } from "@giggacode/core/kv"
import { Location } from "@giggacode/core/location"
import { Machines } from "@giggacode/core/machine/machines"
import { Mcp } from "@giggacode/core/mcp/index"
import { Model } from "@giggacode/core/model"
import { ModelsDev } from "@giggacode/core/models-dev"
import { Npm } from "@giggacode/util/npm"
import { Plugin } from "@giggacode/core/plugin"
import { PluginHooks } from "@giggacode/core/plugin/hooks"
import { ClaudeWebSearch } from "@giggacode/core/plugin/provider/claude-agent/claude/websearch"
import { ProviderRefresh } from "@giggacode/core/plugin/provider/refresh"
import { Provider } from "@giggacode/core/provider"
import { PushList } from "@giggacode/core/push/list"
import { PushSender } from "@giggacode/core/push/sender"
import { Session } from "@giggacode/core/session"
import { SessionInbox } from "@giggacode/core/session/inbox"
import { SessionRunnerModel } from "@giggacode/core/session/runner/model"
import { SharedCache } from "@giggacode/core/shared-cache"
import { InstructionEntry } from "@giggacode/core/session/instruction-entry"
import { PersistentPty } from "@giggacode/core/persistent-pty"
import { LocationServiceMap } from "@giggacode/core/location-service-map"
import { AppNodeBuilder } from "@giggacode/core/effect/app-node-builder"
import { Permission } from "@giggacode/core/permission"
import { Reference } from "@giggacode/core/reference"
import { Rpc } from "@giggacode/core/rpc"
import { Skill } from "@giggacode/core/skill"
import { SkillDiscovery } from "@giggacode/core/skill/discovery"
import { Watcher } from "@giggacode/core/filesystem/watcher"
import { Tool } from "@giggacode/core/tool"
import { Vcs } from "@giggacode/core/vcs"
import { VideoGeneration } from "@giggacode/core/video-generation"
import { WebSearch } from "@giggacode/core/websearch"
import { Worktree } from "@giggacode/core/worktree"
import { WorktreeStrategies } from "@giggacode/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    speech: () => Effect.die("unused"),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    transcription: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      aiHttpClient,
      Plugin.node,
      ProviderRefresh.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      ClaudeWebSearch.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Identity.node,
      Integration.node,
      Job.node,
      KV.node,
      Machines.node,
      Mcp.node,
      SessionInbox.node,
      Session.node,
      SessionRunnerModel.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      PushList.node,
      PushSender.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
