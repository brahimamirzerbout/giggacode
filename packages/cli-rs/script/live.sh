#!/bin/sh
# Runs giggacode-native against the elected giggacode background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [giggacode-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(giggacode service status)
GIGGACODE_PASSWORD=$(giggacode service get password)
GIGGACODE_TUI_CHANNEL=dev
export GIGGACODE_PASSWORD GIGGACODE_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin giggacode-native)
exec "$rs/target/debug/giggacode-native" "$@" --server "$server"
