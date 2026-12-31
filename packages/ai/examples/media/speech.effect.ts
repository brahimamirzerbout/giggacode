import { Effect, Stream } from "effect"
import { AI, ai } from "@giggacode/ai/effect"
import { deepgram } from "@giggacode/ai/providers"

const model = deepgram().speech("aura-2-thalia-en")

// #region speech
export const program = Effect.gen(function* () {
  const response = yield* ai.speech.generate({
    model,
    text: "Hello from GiggaCode.",
  })
  const received = yield* ai.speech.stream({ model, text: "Hello from GiggaCode.", format: "pcm" }).pipe(
    Stream.runFold(
      () => 0,
      (total, event) => (event.type === "audio-delta" ? total + event.chunk.byteLength : total),
    ),
  )
  return { mediaType: response.audio.mediaType, received }
})
// #endregion

if (import.meta.main) console.log(await Effect.runPromise(program.pipe(Effect.provide(AI.layerFetch))))
