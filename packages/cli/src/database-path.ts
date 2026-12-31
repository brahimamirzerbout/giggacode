import path from "node:path"
import { GIGGACODE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.GIGGACODE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(GIGGACODE_CHANNEL) ||
    process.env.GIGGACODE_DISABLE_CHANNEL_DB === "1" ||
    process.env.GIGGACODE_DISABLE_CHANNEL_DB === "true"
      ? "giggacode.db"
      : `opencode-${GIGGACODE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
