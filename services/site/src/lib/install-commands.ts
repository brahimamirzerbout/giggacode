// Every GiggaCode install command the site shows: the home install row, the Terminal, Mini and SDK
// pages, the docs, llms.txt, the view-source comment, voice answers and the console API.
// Checked on 5 Nov 2026 against the release workflow on origin/dev (.github/release/publish-npm.sh,
// publish-homebrew.sh, publish-aur.sh, the repo's install script) and the live registries, where each
// one installed GiggaCode 2.2.5:
// - npm: @giggacode/cli, dist-tag latest = 2.2.5. Its postinstall links the platform binary, so Bun
//   needs --trust and pnpm needs --allow-build. mise resolves `giggacode` to npm:@giggacode/cli.
// - https://giggacode.ai/v2/install reads giggacode.ai/update/api/latest/cli/npm (@giggacode/cli 2.2.5).
// - Homebrew: anomalyco/tap/giggacode-v2 = 2.2.5. AUR: giggacode-beta = 2.2.5-1.
// GiggaCode 1 still lives under the old names: the giggacode-ai npm package (1.19.5),
// https://giggacode.ai/install, anomalyco/tap/giggacode (1.19.5) and the giggacode-bin AUR package
// (1.19.5). test/install-commands.test.ts keeps them out of the site.

/** The home install row, the Terminal and Mini pages, llms.txt, the console API and the view-source comment. */
export const installs = [
  { id: "curl", name: "Script", command: "curl -fsSL https://giggacode.ai/v2/install | bash" },
  { id: "npm", name: "npm", command: "npm install -g @giggacode/cli" },
  { id: "bun", name: "Bun", command: "bun install -g --trust @giggacode/cli" },
  { id: "brew", name: "Homebrew", command: "brew install anomalyco/tap/giggacode-v2" },
  { id: "paru", name: "AUR", command: "paru -S giggacode-beta" },
] as const

/** The docs intro's install tabs: every channel that installs GiggaCode 2. */
export const docsInstalls = [
  { label: "curl", code: installs[0].command },
  { label: "homebrew", code: installs[3].command },
  { label: "npm", code: installs[1].command },
  { label: "bun", code: installs[2].command },
  { label: "pnpm", code: "pnpm add -g --allow-build=@giggacode/cli @giggacode/cli" },
  { label: "yarn", code: "yarn global add @giggacode/cli" },
  { label: "vite+", code: "vp install -g @giggacode/cli" },
  { label: "aur", code: installs[4].command },
  { label: "mise", code: "mise use -g giggacode" },
  { label: "winget", code: "winget install --id Anomaly.GiggaCode --exact" },
]

/** The v2 SDK (@giggacode/sdk, dist-tag latest = 2.2.5). */
export const sdkInstalls = [
  { id: "npm", command: "npm i @giggacode/sdk" },
  { id: "bun", command: "bun add @giggacode/sdk" },
] as const

/** @giggacode/ai and giggacode-ai (Rust) install commands. */
export const aiInstalls = [
  { id: "bun", command: "bun add @giggacode/ai" },
  { id: "npm", command: "npm i @giggacode/ai" },
  { id: "cargo", command: "cargo add giggacode-ai" },
] as const

/** The desktop app's Homebrew cask (giggacode-desktop = 2.2.5). */
export const desktopInstall = { id: "cask", command: "brew install --cask giggacode-desktop" }
