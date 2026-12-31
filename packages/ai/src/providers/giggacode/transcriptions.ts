import { Provider } from "../../provider.js"
import { giggacode } from "../giggacode.js"
export type Settings = Provider.SettingsOf<typeof giggacode, "openai-transcription">
export const model = Provider.entrypoint(giggacode, { api: "openai-transcription" })
