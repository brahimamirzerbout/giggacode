# Examples

Small runnable programs for every public API of `@giggacode/ai`, with the Promise version (`<name>.ts`) next to the
Effect version (`<name>.effect.ts`) wherever the API exists on both entry points. They import only public paths
(`@giggacode/ai`, `@giggacode/ai/effect`, `@giggacode/ai/providers`, `@giggacode/ai/apis`).

| Topic                    | Examples                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [basics](basics)         | `text`, `generate`, `stream` and `collect`, conversations, finish reasons, raw events, the message model                                                                             |
| [tools](tools)           | `ai.loop`, tool calls you run yourself, Zod / Valibot / JSON Schema tools, freeform tools, async tools                                                                               |
| [media](media)           | images (and previews, and jobs), speech, transcription (and jobs), video (polled, streamed, jobs), embeddings, decisions, `Media` inputs and asset helpers, media `request` builders |
| [providers](providers)   | built-in providers and package paths, every provider and wire API, `Provider.make`, custom `Api.make`                                                                                |
| [errors](errors)         | the `reason` union, `isRetryable`, `retryAfterMs` and retries, incomplete answers                                                                                                    |
| [http](http)             | client and per-call middleware, timeouts in milliseconds and `Duration`s, `native` options, `http` overlays                                                                          |
| [websocket](websocket)   | a WebSocket pool with `closeIdleAfter` behind `AI.make({ webSocket })` / `WebSocket.Service`                                                                                         |
| [compaction](compaction) | `ai.compact` with the endpoint and the streamed checkpoint                                                                                                                           |
| [testing](testing)       | a fake `fetch` for the Promise API                                                                                                                                                   |

[`tutorial.ts`](tutorial.ts) is a longer walkthrough of the Effect API (`bun examples/tutorial.ts <example>`).

## Running

Each file runs on its own with the provider's key in the environment:

```sh
OPENAI_API_KEY=... bun examples/basics/text.ts
OPENAI_API_KEY=... bun examples/basics/text.effect.ts
```

## How they run in tests

[`test/examples.test.ts`](../test/examples.test.ts) runs every example offline against recorded HTTP and WebSocket
traffic in `test/fixtures/recordings/examples/<topic>/<name>.json`. The examples take their transport from one place:

- A Promise example exports `main(fetch?)` and builds its client with `const ai = AI.make({ fetch })`. With no
  argument that is the default `ai`; the test passes a `fetch` that answers from the cassette. The WebSocket example
  also takes a `connector`.
- An Effect example exports `program`, which needs `AI.Service`, and runs it with `AI.layerFetch` when started
  directly. The test provides `AI.layerWith(<recorded HttpClient>)` instead. An example that builds its own services
  exports `layer(base)` too.

The Promise and Effect versions of an example share one cassette, so they must send the same requests. Without a
cassette, and outside CI, the test records one live with the key from the environment. Media and transcription jobs
replay copies of `xai-video` and `assemblyai-transcription` recordings with the running polls dropped, so replay never
waits between polls; `errors/retry` starts with a hand-written 429.

## Snippets for docs

Mark the part of an example docs should show with `// #region <id>` and `// #endregion`; regions with the same id in
one file join, so a snippet can include the imports. Then:

- `bun script/examples.ts snippets` prints every region as JSON, keyed `<topic>/<file>#<id>` with its file and code,
  for the docs site to read.
- A block in `README.md` preceded by `<!-- example: <topic>/<file>#<id> -->` is that region;
  `bun script/examples.ts readme` refreshes them and the test fails when one is stale.

## Parity with `giggacode-ai` (Rust)

Every Promise example here has a Rust twin in `packages/ai-rs/crates/giggacode-ai/examples/<topic>_<name>.rs` with the
same `#region` ids and shared cassettes. Intentional differences:

- **TypeScript-only:** `tutorial.ts` (interactive Effect walkthrough).
- **Rust-only:** 14 provider-focused examples (`providers_alibaba.rs`, `providers_amazon_bedrock.rs`,
  `providers_anthropic.rs`, `providers_anthropic_cache.rs`, `providers_anthropic_compatible.rs`,
  `providers_anthropic_pdf.rs`, `providers_azure.rs`, `providers_google.rs`, `providers_google_vertex.rs`,
  `providers_meta.rs`, `providers_minimax.rs`, `providers_moonshot.rs`, `providers_tier1_fleet.rs`, and
  `providers_zai.rs`) demonstrating typed Rust provider handles and per-provider option structs.

## Every export

Generated by `bun script/examples.ts audit` from the runtime exports of each public entry point and the methods of each
`ai`; type-only exports aren't listed. `bun script/examples.ts unused` prints the ones no example uses.

<!-- prettier-ignore-start -->
<!-- audit -->
| Export | Entry points | Promise examples | Effect examples | Coverage |
| --- | --- | --- | --- | --- |
| `AI` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 36 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 37 more | both |
| `AIError` | `@giggacode/ai` `@giggacode/ai/effect` | [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts), [errors/retry](errors/retry.ts) and 3 more | [providers/custom-api](providers/custom-api.effect.ts) | both |
| `Api` | `@giggacode/ai` `@giggacode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [providers/custom-api](providers/custom-api.effect.ts) | both |
| `CompactionPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `EffortPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Media` | `@giggacode/ai` `@giggacode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `MediaPart` | `@giggacode/ai` `@giggacode/ai/effect` | — | — | not covered |
| `Message` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 8 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 8 more | both |
| `ModelID` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Provider` | `@giggacode/ai` `@giggacode/ai/effect` | [providers/catalog](providers/catalog.ts), [providers/custom-api](providers/custom-api.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/custom-api](providers/custom-api.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `ProviderID` | `@giggacode/ai` `@giggacode/ai/effect` | — | [basics/messages](basics/messages.effect.ts) | Effect only |
| `ReasoningEfforts` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ReasoningPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Secret` | `@giggacode/ai` `@giggacode/ai/effect` | [providers/built-in](providers/built-in.ts) | [providers/built-in](providers/built-in.effect.ts) | both |
| `StreamEvent` | `@giggacode/ai` `@giggacode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [basics/stream](basics/stream.effect.ts), [providers/custom-api](providers/custom-api.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) and 2 more | both |
| `SystemPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `TextPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolCallPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolDefinition` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolEntry` | `@giggacode/ai` `@giggacode/ai/effect` | — | — | not covered |
| `ToolNamespace` | `@giggacode/ai` `@giggacode/ai/effect` | — | — | not covered |
| `ToolResultPart` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolResultValue` | `@giggacode/ai` `@giggacode/ai/effect` | — | — | not covered |
| `WebSocket` | `@giggacode/ai` `@giggacode/ai/effect` | [websocket/pool](websocket/pool.ts) | [websocket/pool](websocket/pool.effect.ts) | both |
| `ai` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts), [basics/text](basics/text.ts) and 8 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 36 more | both |
| `isContextOverflow` | `@giggacode/ai` `@giggacode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `isRetryable` | `@giggacode/ai` `@giggacode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `tool` | `@giggacode/ai` `@giggacode/ai/effect` | [tools/async-tools](tools/async-tools.ts), [tools/bash-agent](tools/bash-agent.ts), [tools/freeform](tools/freeform.ts) and 3 more | [tools/async-tools](tools/async-tools.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts), [tools/freeform](tools/freeform.effect.ts) and 3 more | both |
| `ai.media.bytes` | `@giggacode/ai` `@giggacode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts), [media/inputs](media/inputs.ts) and 1 more | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts), [media/inputs](media/inputs.effect.ts) and 1 more | both |
| `ai.media.base64` | `@giggacode/ai` `@giggacode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.dataUrl` | `@giggacode/ai` `@giggacode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.chunks` | `@giggacode/ai` `@giggacode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.materialize` | `@giggacode/ai` `@giggacode/ai/effect` | [media/inputs](media/inputs.ts), [media/video](media/video.ts) | [media/inputs](media/inputs.effect.ts), [media/video](media/video.effect.ts) | both |
| `ai.media.file` | `@giggacode/ai` `@giggacode/ai/effect` | [media/decisions](media/decisions.ts), [media/inputs](media/inputs.ts), [media/transcription-jobs](media/transcription-jobs.ts) and 1 more | [media/decisions](media/decisions.effect.ts), [media/inputs](media/inputs.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) and 1 more | both |
| `ai.media.write` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image](media/image.ts), [media/inputs](media/inputs.ts), [media/speech](media/speech.ts) and 1 more | [media/inputs](media/inputs.effect.ts) | both |
| `ai.request` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts) and 3 more | [basics/conversation](basics/conversation.effect.ts), [basics/messages](basics/messages.effect.ts), [basics/stream](basics/stream.effect.ts) and 3 more | both |
| `ai.generate` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 7 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/outcomes](basics/outcomes.effect.ts) and 6 more | both |
| `ai.text` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/text](basics/text.ts), [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts) and 9 more | [basics/text](basics/text.effect.ts), [errors/incomplete](errors/incomplete.effect.ts), [errors/reasons](errors/reasons.effect.ts) and 8 more | both |
| `ai.stream` | `@giggacode/ai` `@giggacode/ai/effect` | [basics/raw-events](basics/raw-events.ts), [basics/stream](basics/stream.ts) | [basics/raw-events](basics/raw-events.effect.ts), [basics/stream](basics/stream.effect.ts) | both |
| `ai.loop` | `@giggacode/ai` `@giggacode/ai/effect` | [tools/bash-agent](tools/bash-agent.ts), [tools/loop](tools/loop.ts), [tools/schemas](tools/schemas.ts) | [tools/bash-agent](tools/bash-agent.effect.ts), [tools/loop](tools/loop.effect.ts), [tools/schemas](tools/schemas.effect.ts) | both |
| `ai.compact` | `@giggacode/ai` `@giggacode/ai/effect` | [compaction/checkpoint](compaction/checkpoint.ts), [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts), [compaction/endpoint](compaction/endpoint.effect.ts) | both |
| `ai.canCompact` | `@giggacode/ai` `@giggacode/ai/effect` | [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts) | both |
| `ai.image.request` | `@giggacode/ai` `@giggacode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.image.generate` | `@giggacode/ai` `@giggacode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts) | both |
| `ai.image.stream` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image-stream](media/image-stream.ts) | [media/image-stream](media/image-stream.effect.ts) | both |
| `ai.image.start` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.status` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.result` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.cancel` | `@giggacode/ai` `@giggacode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.decide` | `@giggacode/ai` `@giggacode/ai/effect` | [media/decisions](media/decisions.ts) | [media/decisions](media/decisions.effect.ts) | both |
| `ai.embed` | `@giggacode/ai` `@giggacode/ai/effect` | [media/embeddings](media/embeddings.ts) | [media/embeddings](media/embeddings.effect.ts) | both |
| `ai.video.request` | `@giggacode/ai` `@giggacode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.video.generate` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video](media/video.ts) | [media/video](media/video.effect.ts) | both |
| `ai.video.stream` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video-stream](media/video-stream.ts) | [media/video-stream](media/video-stream.effect.ts) | both |
| `ai.video.start` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.status` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.result` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.cancel` | `@giggacode/ai` `@giggacode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.speech.request` | `@giggacode/ai` `@giggacode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.speech.generate` | `@giggacode/ai` `@giggacode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.speech.stream` | `@giggacode/ai` `@giggacode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.transcription.request` | `@giggacode/ai` `@giggacode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.transcription.generate` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.stream` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.start` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.status` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.result` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.cancel` | `@giggacode/ai` `@giggacode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `AIErrorReason` | `@giggacode/ai/effect` | — | — | not covered |
| `AssistantMessage` | `@giggacode/ai/effect` | — | — | not covered |
| `CacheHint` | `@giggacode/ai/effect` | — | — | not covered |
| `CacheOptions` | `@giggacode/ai/effect` | — | — | not covered |
| `CachePolicy` | `@giggacode/ai/effect` | — | — | not covered |
| `CacheTTL` | `@giggacode/ai/effect` | — | — | not covered |
| `ChoiceAnswer` | `@giggacode/ai/effect` | — | — | not covered |
| `ChoiceQuestion` | `@giggacode/ai/effect` | — | — | not covered |
| `ChoiceValue` | `@giggacode/ai/effect` | — | — | not covered |
| `CompactionCheckpointResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `CompactionResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `ContentBlockID` | `@giggacode/ai/effect` | — | — | not covered |
| `ContentPart` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionAnswer` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionErrorAnswer` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionErrorReason` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionJsonPart` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionMediaPart` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionPart` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionQuestion` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `DecisionTextPart` | `@giggacode/ai/effect` | — | — | not covered |
| `EmbeddingModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `EmbeddingResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `EmbeddingValue` | `@giggacode/ai/effect` | — | — | not covered |
| `FinishDetails` | `@giggacode/ai/effect` | — | — | not covered |
| `FinishEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `FinishReason` | `@giggacode/ai/effect` | — | — | not covered |
| `Freeform` | `@giggacode/ai/effect` | — | — | not covered |
| `GenerationOptions` | `@giggacode/ai/effect` | — | — | not covered |
| `HttpContext` | `@giggacode/ai/effect` | — | — | not covered |
| `HttpRateLimitDetails` | `@giggacode/ai/effect` | — | — | not covered |
| `HttpTimeout` | `@giggacode/ai/effect` | — | — | not covered |
| `ImageAspectRatio` | `@giggacode/ai/effect` | — | — | not covered |
| `ImageEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ImageModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `ImageResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `JsonSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `LanguageModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `MediaEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `MessageRole` | `@giggacode/ai/effect` | — | — | not covered |
| `NativeMetadata` | `@giggacode/ai/effect` | — | — | not covered |
| `NativeOptions` | `@giggacode/ai/effect` | — | — | not covered |
| `PartialResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `PredicateAnswer` | `@giggacode/ai/effect` | — | — | not covered |
| `PredicateQuestion` | `@giggacode/ai/effect` | — | — | not covered |
| `RawEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ReasoningDeltaEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ReasoningEffort` | `@giggacode/ai/effect` | — | — | not covered |
| `ReasoningEndEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ReasoningStartEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `RequestEncoding` | `@giggacode/ai/effect` | — | — | not covered |
| `ResponseID` | `@giggacode/ai/effect` | — | — | not covered |
| `ScoreAnswer` | `@giggacode/ai/effect` | — | — | not covered |
| `ScoreQuestion` | `@giggacode/ai/effect` | — | — | not covered |
| `SpeechEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `SpeechModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `SpeechResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `SpeechTimestamp` | `@giggacode/ai/effect` | — | — | not covered |
| `SpeechVoice` | `@giggacode/ai/effect` | — | — | not covered |
| `StepFinishEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `StepStartEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `SystemMessage` | `@giggacode/ai/effect` | — | — | not covered |
| `TextDeltaEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `TextEndEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `TextStartEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `TimeoutScope` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolCallEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolCallID` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolChanges` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolChoice` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolFailure` | `@giggacode/ai/effect` | — | [tools/bash-agent](tools/bash-agent.effect.ts) | Effect only |
| `ToolInputDeltaEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolInputEndEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolInputErrorEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolInputStartEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolMessage` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolResultEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `ToolRuntime` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionSegment` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionTimestamps` | `@giggacode/ai/effect` | — | — | not covered |
| `TranscriptionWord` | `@giggacode/ai/effect` | — | — | not covered |
| `TransportOperation` | `@giggacode/ai/effect` | — | — | not covered |
| `TransportType` | `@giggacode/ai/effect` | — | — | not covered |
| `Usage` | `@giggacode/ai/effect` | — | — | not covered |
| `UserMessage` | `@giggacode/ai/effect` | — | — | not covered |
| `VideoAspectRatio` | `@giggacode/ai/effect` | — | — | not covered |
| `VideoEvent` | `@giggacode/ai/effect` | — | — | not covered |
| `VideoModelSchema` | `@giggacode/ai/effect` | — | — | not covered |
| `VideoResponse` | `@giggacode/ai/effect` | — | — | not covered |
| `ChatCompletions` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `CohereChat` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Converse` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Gemini` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Interactions` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Messages` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `MistralChat` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIEmbeddings` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIImages` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Responses` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `SystemOne` | `@giggacode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Extraction` | `@giggacode/ai/experimental` | — | — | not covered |
| `ExtractionResponse` | `@giggacode/ai/experimental` | — | — | not covered |
| `Realtime` | `@giggacode/ai/experimental` | — | — | not covered |
| `cloudflareWorkersAIExtractionModel` | `@giggacode/ai/experimental` | — | — | not covered |
| `alibaba` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `amazonBedrock` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `anthropic` | `@giggacode/ai/providers` | [providers/built-in](providers/built-in.ts), [tools/bash-agent](tools/bash-agent.ts) | [providers/built-in](providers/built-in.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) | both |
| `anthropicCompatible` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `assemblyai` | `@giggacode/ai/providers` | [media/requests](media/requests.ts), [media/transcription-jobs](media/transcription-jobs.ts) | [media/requests](media/requests.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `azure` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `baseten` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `byteplus` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cartesia` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cerebras` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareAIGateway` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareWorkersAI` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cohere` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepgram` | `@giggacode/ai/providers` | [media/requests](media/requests.ts), [media/speech](media/speech.ts), [providers/catalog](providers/catalog.ts) | [media/requests](media/requests.effect.ts), [media/speech](media/speech.effect.ts), [providers/catalog](providers/catalog.effect.ts) | both |
| `deepinfra` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepseek` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `digitalocean` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `elevenlabs` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `fireworks` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `google` | `@giggacode/ai/providers` | [media/google-interactions-image](media/google-interactions-image.ts), [providers/built-in](providers/built-in.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [providers/built-in](providers/built-in.effect.ts) | both |
| `googleVertex` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `groq` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `meta` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `minimax` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `mistral` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `moonshot` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openai` | `@giggacode/ai/providers` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 28 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 27 more | both |
| `openaiCompatible` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `giggacode` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openrouter` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `togetherai` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `typesafeAI` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `venice` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `vercelAIGateway` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `volcengine` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `xai` | `@giggacode/ai/providers` | [media/requests](media/requests.ts), [media/video-jobs](media/video-jobs.ts), [media/video-stream](media/video-stream.ts) and 1 more | [media/requests](media/requests.effect.ts), [media/video-jobs](media/video-jobs.effect.ts), [media/video-stream](media/video-stream.effect.ts) and 1 more | both |
| `zai` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `zaiCodingPlan` | `@giggacode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
<!-- /audit -->
<!-- prettier-ignore-end -->
