// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { GiggaCode } from "./client.js"

export * from "./generated/index"
export { GiggaCode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@giggacode/schema/agent"
export { Command } from "@giggacode/schema/command"
export { Config } from "@giggacode/schema/config"
export { Credential } from "@giggacode/schema/credential"
export { Event } from "@giggacode/schema/event"
export { EventLog } from "@giggacode/schema/event-log"
export { FileSystem } from "@giggacode/schema/filesystem"
export { Form } from "@giggacode/schema/form"
export { Integration } from "@giggacode/schema/integration"
export { Location } from "@giggacode/schema/location"
export { Model } from "@giggacode/schema/model"
export { Permission } from "@giggacode/schema/permission"
export { PermissionSaved } from "@giggacode/schema/permission-saved"
export { Project } from "@giggacode/schema/project"
export { Worktree } from "@giggacode/schema/worktree"
export { Vcs } from "@giggacode/schema/vcs"
export { Provider } from "@giggacode/schema/provider"
export { Pty } from "@giggacode/schema/pty"
export { Question } from "@giggacode/schema/question"
export { Reference } from "@giggacode/schema/reference"
export { WebSearch } from "@giggacode/schema/websearch"
export { AbsolutePath, RelativePath } from "@giggacode/schema/schema"
export { Session } from "@giggacode/schema/session"
export { SessionInbox } from "@giggacode/schema/session-inbox"
export { SessionMessage } from "@giggacode/schema/session-message"
export { Skill } from "@giggacode/schema/skill"
export { Prompt } from "@giggacode/schema/prompt"
export { PromptInput } from "@giggacode/schema/prompt-input"
export type { OpenCodeEvent } from "@giggacode/protocol/groups/event"
export type OpenCodeClient = Effect.Success<ReturnType<typeof GiggaCode.make>>
