import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@giggacode/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@giggacode/protocol/client"
import { Agent } from "@giggacode/schema/agent"
import { Artifact } from "@giggacode/schema/artifact"
import { Automation } from "@giggacode/schema/automation"
import { BlobStore } from "@giggacode/schema/blob-store"
import { Command } from "@giggacode/schema/command"
import { Config } from "@giggacode/schema/config"
import { Credential } from "@giggacode/schema/credential"
import { Event } from "@giggacode/schema/event"
import { EventLog } from "@giggacode/schema/event-log"
import { FileDiff } from "@giggacode/schema/file-diff"
import { FileSystem } from "@giggacode/schema/filesystem"
import { Form } from "@giggacode/schema/form"
import { Generate } from "@giggacode/schema/generate"
import { Instruction } from "@giggacode/schema/instruction"
import { InstructionEntry } from "@giggacode/schema/instruction-entry"
import { Integration } from "@giggacode/schema/integration"
import { Job } from "@giggacode/schema/job"
import { Location } from "@giggacode/schema/location"
import { Mcp } from "@giggacode/schema/mcp"
import { Model } from "@giggacode/schema/model"
import { Money } from "@giggacode/schema/money"
import { Permission } from "@giggacode/schema/permission"
import { PermissionSaved } from "@giggacode/schema/permission-saved"
import { Plugin } from "@giggacode/schema/plugin"
import { Project } from "@giggacode/schema/project"
import { Worktree } from "@giggacode/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@giggacode/schema/prompt"
import { PromptInput } from "@giggacode/schema/prompt-input"
import { Provider } from "@giggacode/schema/provider"
import { Pty } from "@giggacode/schema/pty"
import { Push } from "@giggacode/schema/push"
import { PtyTicket } from "@giggacode/schema/pty-ticket"
import { Question } from "@giggacode/schema/question"
import { Reference } from "@giggacode/schema/reference"
import { AbsolutePath, RelativePath } from "@giggacode/schema/schema"
import { Session } from "@giggacode/schema/session"
import { SessionAsset } from "@giggacode/schema/session-asset"
import { SessionContextUsage } from "@giggacode/schema/session-context-usage"
import { SessionMessage } from "@giggacode/schema/session-message"
import { SessionInbox } from "@giggacode/schema/session-inbox"
import { Shell } from "@giggacode/schema/shell"
import { Skill } from "@giggacode/schema/skill"
import { Snapshot } from "@giggacode/schema/snapshot"
import { UsageLimits } from "@giggacode/schema/usage-limits"
import { Vcs } from "@giggacode/schema/vcs"
import { WebSearch } from "@giggacode/schema/websearch"
import { Workspace } from "@giggacode/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@giggacode/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@giggacode/schema/artifact", Artifact),
  ...namespaceTypes("BlobStore", "@giggacode/schema/blob-store", BlobStore),
  ...namespaceTypes("Automation", "@giggacode/schema/automation", Automation),
  ...namespaceTypes("Command", "@giggacode/schema/command", Command),
  ...namespaceTypes("Config", "@giggacode/schema/config", Config),
  ...namespaceTypes("Credential", "@giggacode/schema/credential", Credential),
  ...namespaceTypes("Event", "@giggacode/schema/event", Event),
  ...namespaceTypes("EventLog", "@giggacode/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@giggacode/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@giggacode/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@giggacode/schema/form", Form),
  ...namespaceTypes("Generate", "@giggacode/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@giggacode/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@giggacode/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@giggacode/schema/integration", Integration),
  ...namespaceTypes("Job", "@giggacode/schema/job", Job),
  typeReference("Location.PublicRef", "@giggacode/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@giggacode/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@giggacode/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@giggacode/schema/model", Model),
  ...namespaceTypes("Money", "@giggacode/schema/money", Money),
  ...namespaceTypes("Permission", "@giggacode/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@giggacode/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@giggacode/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@giggacode/schema/project", Project),
  ...namespaceTypes("Worktree", "@giggacode/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@giggacode/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@giggacode/schema/provider", Provider),
  ...namespaceTypes("Pty", "@giggacode/schema/pty", Pty),
  ...namespaceTypes("Push", "@giggacode/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@giggacode/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@giggacode/schema/question", Question),
  ...namespaceTypes("Reference", "@giggacode/schema/reference", Reference),
  ...namespaceTypes("Session", "@giggacode/schema/session", Session),
  ...namespaceTypes("SessionAsset", "@giggacode/schema/session-asset", SessionAsset),
  ...namespaceTypes("SessionContextUsage", "@giggacode/schema/session-context-usage", SessionContextUsage),
  ...namespaceTypes("SessionMessage", "@giggacode/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@giggacode/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@giggacode/schema/shell", Shell),
  ...namespaceTypes("Skill", "@giggacode/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@giggacode/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@giggacode/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@giggacode/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@giggacode/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@giggacode/schema/workspace", Workspace),
  typeReference("Prompt", "@giggacode/schema/prompt", Prompt),
  typeReference("PromptMention", "@giggacode/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@giggacode/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@giggacode/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@giggacode/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@giggacode/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "OpenCodeEvent",
              import: 'import type { OpenCodeEvent } from "@giggacode/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
