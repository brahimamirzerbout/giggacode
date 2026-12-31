# C09: the database name in `debug paths`

TypeScript: `databasePath` names the file after the channel embedded at build time (`version.ts`):
`giggacode.db` for `latest`, `dev`, `beta`, `next`, and `prod`, else `opencode-<channel>.db`. A build run from
source has channel `local`, so it prints `giggacode-local.db`.

Rust: the same rule, `GIGGACODE_DB` and `GIGGACODE_DISABLE_CHANNEL_DB` included, using runtime
`GIGGACODE_CHANNEL`, else the compile-time `GIGGACODE_CHANNEL` baked into `giggacode-local`, else `latest`.
A build compiled without `GIGGACODE_CHANNEL` and run without it prints `giggacode.db`, the database of a
released client.

Reason: builds compiled without `GIGGACODE_CHANNEL` default to `latest` (whose service and database the
client uses by default), and runtime `GIGGACODE_CHANNEL` still overrides the build channel. The P-CLI
scenario `C.1/debug-paths` sets `GIGGACODE_DISABLE_CHANNEL_DB=1` so both sides print `giggacode.db`.
