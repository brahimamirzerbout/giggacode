import { Provider } from "../../provider.js"
import { giggacode } from "../giggacode.js"
export type Settings = Provider.SettingsOf<typeof giggacode, "openai-speech">
export const model = Provider.entrypoint(giggacode, { api: "openai-speech" })
