import { Provider } from "../../provider.js"
import { giggacode } from "../giggacode.js"
export type Settings = Provider.SettingsOf<typeof giggacode, "system-one">
export const model = Provider.entrypoint(giggacode, { api: "system-one" })
