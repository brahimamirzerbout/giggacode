#!/usr/bin/env bash
# Installs a build as "GiggaCode Dev.app" in ~/Applications and relaunches it without the window
# blinking (the repo's scripts/mac-app). Pass app arguments after the binary path:
#   apps/desktop/scripts/bundle.sh target/release/giggacode-desktop --live
#   MAC_APP_FLAGS="--wait-idle 20" apps/desktop/scripts/bundle.sh ...   (unattended rebuilds)
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=${1:-../../target/release/giggacode-desktop}
shift || true
test -x "$BIN" || { echo "no binary at $BIN (build with: cargo build --release -p giggacode-desktop)" >&2; exit 1; }
APP_NAME=${GIGGACODE_RUNE_APP_NAME:-OpenCode Dev}
BUNDLE_ID=${GIGGACODE_RUNE_BUNDLE_ID:-ai.giggacode.desktop.local}
# shellcheck disable=SC2086
exec ../../scripts/mac-app --name "$APP_NAME" --id "$BUNDLE_ID" --exe giggacode-desktop \
  --bin "$BIN" --icon assets/icon-dev/icon.icns ${MAC_APP_FLAGS:-} -- "$@"
