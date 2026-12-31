// `debug paths db` with a relative `GIGGACODE_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { GIGGACODE_DB: "../custom/./my.db" },
})
