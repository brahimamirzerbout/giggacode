import { Option, Schema } from "effect"

declare const GIGGACODE_VERSION: string
declare const GIGGACODE_CHANNEL: string
declare const GIGGACODE_ARTIFACT: string
declare const GIGGACODE_RELEASE_HIGHLIGHTS: string

const version = typeof GIGGACODE_VERSION === "string" ? GIGGACODE_VERSION : "local"
const channel = typeof GIGGACODE_CHANNEL === "string" ? GIGGACODE_CHANNEL : "local"
const artifact = typeof GIGGACODE_ARTIFACT === "string" ? GIGGACODE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof GIGGACODE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(GIGGACODE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as GIGGACODE_VERSION,
  channel as GIGGACODE_CHANNEL,
  artifact as GIGGACODE_ARTIFACT,
  highlights as GIGGACODE_HIGHLIGHTS,
}
export const GIGGACODE_LOCAL = channel === "local"
